<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Mail\OrderPaidMail;
use App\Models\Order;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

// Pago simulado: valida la tarjeta pero no cobra nada ni guarda sus datos.
// Las tarjetas que terminan en 0000 se rechazan, para poder probar ese caso
class PaymentController extends Controller
{
    // POST /api/orders/{order}/pay
    public function store(Request $request, Order $order): JsonResponse
    {
        // Solo el dueño puede pagar su pedido (404 para no revelar que existe)
        if ($order->user()->isNot($request->user())) {
            abort(404);
        }

        // Solo se paga un pedido pendiente: ni dos veces ni uno cancelado
        if ($order->status !== 'pending') {
            return response()->json(['message' => 'Este pedido ya no se puede pagar.'], 422);
        }

        // "bail": en cuanto falla una regla de un campo, no se comprueban las siguientes
        $data = $request->validate([
            'card_holder' => ['required', 'string', 'max:100'],
            'card_number' => ['bail', 'required', 'string', function ($attribute, $value, $fail) {
                $digits = str_replace(' ', '', $value);

                if (! preg_match('/^\d{13,19}$/', $digits) || ! $this->passesLuhn($digits)) {
                    $fail('El número de tarjeta no es válido.');
                }
            }],
            'card_expiry' => ['bail', 'required', 'regex:/^(0[1-9]|1[0-2])\/\d{2}$/', function ($attribute, $value, $fail) {
                // "!" pone el día a 1: así "02/27" no se desborda a marzo
                if (Carbon::createFromFormat('!m/y', $value)->endOfMonth()->isPast()) {
                    $fail('La tarjeta está caducada.');
                }
            }],
            'card_cvc' => ['required', 'regex:/^\d{3}$/'],
        ], [
            'card_holder.required' => 'Escribe el titular de la tarjeta.',
            'card_number.required' => 'Escribe el número de la tarjeta.',
            'card_expiry.required' => 'Escribe la fecha de caducidad.',
            'card_expiry.regex' => 'La caducidad debe tener el formato MM/AA.',
            'card_cvc.required' => 'Escribe el CVC.',
            'card_cvc.regex' => 'El CVC son los 3 números del dorso.',
        ]);

        // A partir de aquí solo se usa el resultado: los datos de la tarjeta no se guardan
        $digits = str_replace(' ', '', $data['card_number']);

        // Pago rechazado por el "banco": el pedido se cancela
        if (str_ends_with($digits, '0000')) {
            $order->update(['status' => 'cancelled']);

            return response()->json([
                'message' => 'El pago ha sido rechazado y el pedido se ha cancelado. Tus productos siguen en la cesta.',
            ], 402);
        }

        $order->load('items');

        // Pago aceptado. Todo en una transacción: o se hace entero o no se hace nada
        $paid = DB::transaction(function () use ($order, $request) {
            // Bloquea las filas de estos productos hasta terminar: si otro cliente
            // paga a la vez, espera, y nunca se vende la misma unidad dos veces
            $products = Product::whereIn('id', $order->items->pluck('product_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            // Primero se comprueba todo el stock...
            foreach ($order->items as $item) {
                $product = $products->get($item->product_id);

                if (! $product || $product->stock < $item->quantity) {
                    $order->update(['status' => 'cancelled']);
                    return false;
                }
            }

            // ...y solo si hay de todo, se descuenta
            foreach ($order->items as $item) {
                $products->get($item->product_id)->decrement('stock', $item->quantity);
            }

            $order->update([
                'status' => 'paid',
                'payment_id' => 'SIM-'.Str::upper(Str::random(12)),   // id inventado de la "pasarela"
            ]);

            // Se quitan de la cesta los productos comprados
            $request->user()->cartItems()
                ->whereIn('product_id', $order->items->pluck('product_id'))
                ->delete();

            return true;
        });

        if (! $paid) {
            return response()->json([
                'message' => 'Mientras pagabas se ha agotado algún producto y el pedido se ha cancelado. No se ha cobrado nada. Revisa tu cesta.',
            ], 409);
        }

        $order = $order->fresh()->load('items.product');

        // Correo con el resumen del pedido. Si el servidor de correo falla, el pago
        // ya está hecho: se anota el error en el log y el cliente recibe su respuesta igual
        try {
            Mail::to($request->user())->send(new OrderPaidMail($order));
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json(new OrderResource($order));
    }

    // Algoritmo de Luhn: la comprobación que usan las tarjetas reales.
    // De derecha a izquierda, se dobla una cifra de cada dos (si pasa de 9, se le resta 9)
    // y la suma de todas tiene que ser múltiplo de 10
    private function passesLuhn(string $digits): bool
    {
        $sum = 0;
        $double = false;

        for ($i = strlen($digits) - 1; $i >= 0; $i--) {
            $n = (int) $digits[$i];

            if ($double) {
                $n *= 2;
                if ($n > 9) {
                    $n -= 9;
                }
            }

            $sum += $n;
            $double = ! $double;
        }

        return $sum % 10 === 0;
    }
}

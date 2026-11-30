<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    // GET /api/orders
    // Mis pedidos: solo los del usuario conectado, del más reciente al más antiguo
    public function index(Request $request): JsonResponse
    {
        $orders = $request->user()->orders()
            ->with('items.product')            // líneas y productos en la misma consulta
            ->latest()->latest('id')           // si dos pedidos tienen la misma fecha, el id desempata
            ->get();

        return response()->json(OrderResource::collection($orders));
    }

    // POST /api/orders
    // Crea un pedido pendiente a partir de la cesta guardada en el servidor
    public function store(Request $request): JsonResponse
    {
        // La dirección solo es obligatoria en envío a domicilio
        $data = $request->validate([
            'delivery_method' => ['required', Rule::in(['home', 'pickup'])],
            'shipping_address' => ['required_if:delivery_method,home', 'nullable', 'string', 'max:255'],
            'shipping_city' => ['required_if:delivery_method,home', 'nullable', 'string', 'max:255'],
            'shipping_postal_code' => ['required_if:delivery_method,home', 'nullable', 'regex:/^\d{5}$/'],
        ], [
            'delivery_method.required' => 'Elige cómo quieres recibir el pedido.',
            'shipping_address.required_if' => 'Escribe la dirección de envío.',
            'shipping_city.required_if' => 'Escribe la ciudad.',
            'shipping_postal_code.required_if' => 'Escribe el código postal.',
            'shipping_postal_code.regex' => 'El código postal debe tener 5 cifras.',
        ]);

        $user = $request->user();

        // La cesta se lee de la base de datos, nunca de lo que envía el navegador
        $cartItems = $user->cartItems()->with('product')->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Tu cesta está vacía.'], 422);
        }

        // Todos los productos tienen que seguir a la venta y con stock suficiente
        foreach ($cartItems as $item) {
            $product = $item->product;

            if (! $product || ! $product->active || $product->stock < $item->quantity) {
                return response()->json([
                    'message' => 'Algún producto de tu cesta ya no está disponible o no tiene stock suficiente. Revisa tu cesta.',
                ], 422);
            }
        }

        $isHome = $data['delivery_method'] === 'home';
        $shippingCost = $isHome ? config('veria.shipping_cost') : 0;
        $subtotal = $cartItems->sum(fn ($item) => $item->product->price * $item->quantity);

        // Transacción: el pedido y sus líneas se guardan juntos o no se guarda nada
        $order = DB::transaction(function () use ($user, $data, $isHome, $shippingCost, $subtotal, $cartItems) {
            $order = $user->orders()->create([
                'status' => 'pending',
                'delivery_method' => $data['delivery_method'],
                // En recogida no se guarda dirección aunque llegue alguna
                'shipping_address' => $isHome ? $data['shipping_address'] : null,
                'shipping_city' => $isHome ? $data['shipping_city'] : null,
                'shipping_postal_code' => $isHome ? $data['shipping_postal_code'] : null,
                'shipping_cost' => $shippingCost,
                'total' => round($subtotal + $shippingCost, 2),
            ]);

            // Cada línea guarda el precio de ahora: si cambia después, el pedido no cambia
            foreach ($cartItems as $item) {
                $order->items()->create([
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->product->price,
                ]);
            }

            return $order;
        });

        // La cesta NO se vacía y el stock NO se descuenta: eso pasa al confirmarse el pago
        return response()->json(new OrderResource($order->load('items.product')), 201);
    }

    // GET /api/orders/{order}
    public function show(Request $request, Order $order): JsonResponse
    {
        // Solo el dueño puede verlo. 404 en vez de 403 para no revelar que el pedido existe
        if ($order->user()->isNot($request->user())) {
            abort(404);
        }

        return response()->json(new OrderResource($order->load('items.product')));
    }
}

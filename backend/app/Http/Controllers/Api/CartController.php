<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Cesta del usuario con sesión (tabla cart_items).
// Todas las acciones devuelven la cesta completa: el frontend la sustituye
// por lo que dice el servidor y así nunca hay dos versiones distintas.
class CartController extends Controller
{
    // GET /api/cart
    public function index(Request $request): JsonResponse
    {
        return $this->cartResponse($request->user());
    }

    // POST /api/cart/items   { product_id, quantity }
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $user = $request->user();
        $product = Product::findOrFail($data['product_id']);

        if (! $this->isAvailable($product)) {
            return response()->json(['message' => 'Este producto no está disponible.'], 422);
        }

        $this->addToCart($user, $product, $data['quantity']);

        return $this->cartResponse($user);
    }

    // PATCH /api/cart/items/{product}   { quantity }
    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $user = $request->user();

        // Solo puede cambiar una línea de SU cesta: si no existe, 404
        $item = $user->cartItems()->where('product_id', $product->id)->firstOrFail();
        $item->update(['quantity' => min($data['quantity'], $product->stock)]);

        return $this->cartResponse($user);
    }

    // DELETE /api/cart/items/{product}
    public function destroy(Request $request, Product $product): JsonResponse
    {
        $user = $request->user();
        $user->cartItems()->where('product_id', $product->id)->delete();

        return $this->cartResponse($user);
    }

    // POST /api/cart/merge   { items: [ { product_id, quantity }, ... ] }
    // Une la cesta del invitado (localStorage) con la del usuario al iniciar sesión
    public function merge(Request $request): JsonResponse
    {
        // Aquí no se usa "exists": si un producto de la cesta del invitado ya no existe,
        // se ignora esa línea en vez de rechazar toda la fusión
        $data = $request->validate([
            'items' => ['present', 'array'],
            'items.*.product_id' => ['required', 'integer'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $user = $request->user();

        // Todos los productos en una sola consulta, indexados por id
        $productIds = collect($data['items'])->pluck('product_id');
        $products = Product::whereIn('id', $productIds)->get()->keyBy('id');

        // Transacción: o se guarda la fusión entera o no se guarda nada
        DB::transaction(function () use ($data, $products, $user) {
            foreach ($data['items'] as $guestItem) {
                $product = $products->get($guestItem['product_id']);

                if ($product && $this->isAvailable($product)) {
                    $this->addToCart($user, $product, $guestItem['quantity']);
                }
            }
        });

        return $this->cartResponse($user);
    }

    // Suma unidades a la línea del producto (o la crea), sin pasar del stock.
    // La usan "añadir" y "fusionar", que siguen la misma regla
    private function addToCart(User $user, Product $product, int $quantity): void
    {
        // firstOrNew a través de la relación: si no existe, la crea ya con user_id
        $item = $user->cartItems()->firstOrNew(['product_id' => $product->id]);
        $item->quantity = min(($item->quantity ?? 0) + $quantity, $product->stock);
        $item->save();
    }

    // Un producto se puede comprar si está activo y le queda stock
    private function isAvailable(Product $product): bool
    {
        return $product->active && $product->stock > 0;
    }

    // Devuelve la cesta con los datos actuales de cada producto.
    // De paso la corrige: quita lo que ya no se puede comprar y ajusta
    // las cantidades si el stock ha bajado desde que se añadieron
    private function cartResponse(User $user): JsonResponse
    {
        $items = $user->cartItems()->with('product')->orderBy('id')->get();
        $cart = [];

        foreach ($items as $item) {
            $product = $item->product;

            if (! $product || ! $this->isAvailable($product)) {
                $item->delete();
                continue;
            }

            if ($item->quantity > $product->stock) {
                $item->update(['quantity' => $product->stock]);
            }

            // Mismo formato que la cesta del invitado en localStorage,
            // para que el frontend trate las dos igual
            $cart[] = [
                'id' => $product->id,
                'slug' => $product->slug,
                'name' => $product->name,
                'format' => $product->format,
                'price' => (float) $product->price,
                'image_url' => $product->image_url,
                'stock' => (int) $product->stock,
                'quantity' => (int) $item->quantity,
            ];
        }

        return response()->json($cart);
    }
}

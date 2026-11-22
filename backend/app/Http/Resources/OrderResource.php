<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// Cómo se envía un pedido al frontend. Lo usan Tramitar pedido, Pago,
// Confirmación y Mis pedidos, así que todos reciben el mismo formato
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // Suma de las líneas con el precio guardado en el pedido (no el actual)
        $subtotal = $this->items->sum(fn ($item) => $item->unit_price * $item->quantity);

        return [
            'id' => $this->id,
            'status' => $this->status,
            'delivery_method' => $this->delivery_method,
            'shipping_address' => $this->shipping_address,
            'shipping_city' => $this->shipping_city,
            'shipping_postal_code' => $this->shipping_postal_code,
            'subtotal' => round($subtotal, 2),
            'shipping_cost' => (float) $this->shipping_cost,
            'total' => (float) $this->total,
            'created_at' => $this->created_at,
            'items' => $this->items->map(fn ($item) => [
                'product_id' => $item->product_id,
                'name' => $item->product->name,
                'slug' => $item->product->slug,
                'format' => $item->product->format,
                'image_url' => $item->product->image_url,
                'quantity' => (int) $item->quantity,
                'unit_price' => (float) $item->unit_price,
            ]),
        ];
    }
}

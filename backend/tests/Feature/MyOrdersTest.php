<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Mis pedidos: GET /api/orders
class MyOrdersTest extends TestCase
{
    use RefreshDatabase;

    // Crea un pedido del usuario con una línea (2 unidades del producto)
    private function orderFor(User $user, string $status, string $createdAt): Order
    {
        $product = Product::factory()->create(['price' => 3.00]);

        $order = $user->orders()->create([
            'status' => $status,
            'delivery_method' => 'pickup',
            'shipping_cost' => 0,
            'total' => 6.00,
        ]);
        $order->items()->create(['product_id' => $product->id, 'quantity' => 2, 'unit_price' => 3.00]);

        // created_at no es rellenable: se fija aparte para controlar el orden
        $order->created_at = $createdAt;
        $order->save();

        return $order;
    }

    public function test_guests_cannot_see_orders(): void
    {
        $this->getJson('/api/orders')->assertUnauthorized();
    }

    public function test_a_user_without_orders_gets_an_empty_list(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson('/api/orders')
            ->assertOk()
            ->assertExactJson([]);
    }

    public function test_only_the_users_own_orders_are_returned_newest_first(): void
    {
        $lucia = User::factory()->create();
        $pablo = User::factory()->create();

        $old = $this->orderFor($lucia, 'paid', '2026-11-01 10:00:00');
        $new = $this->orderFor($lucia, 'cancelled', '2026-11-20 10:00:00');
        $this->orderFor($pablo, 'paid', '2026-11-25 10:00:00');   // de otro usuario: no debe salir

        $this->actingAs($lucia)
            ->getJson('/api/orders')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.id', $new->id)
            ->assertJsonPath('0.status', 'cancelled')
            ->assertJsonPath('1.id', $old->id);
    }

    public function test_each_order_includes_its_lines_and_totals(): void
    {
        $user = User::factory()->create();
        $this->orderFor($user, 'paid', '2026-11-01 10:00:00');

        $this->actingAs($user)
            ->getJson('/api/orders')
            ->assertOk()
            ->assertJsonPath('0.items.0.quantity', 2)
            ->assertJsonPath('0.items.0.unit_price', 3)
            ->assertJsonPath('0.subtotal', 6)
            ->assertJsonPath('0.total', 6);
    }
}

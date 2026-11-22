<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    // Datos de un envío a domicilio válido
    private function homeData(): array
    {
        return [
            'delivery_method' => 'home',
            'shipping_address' => 'C/ Mayor, 5',
            'shipping_city' => 'Córdoba',
            'shipping_postal_code' => '14001',
        ];
    }

    // Usuario con 2 unidades de un producto de 2,50 € en la cesta
    private function userWithCart(int $stock = 10): array
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['price' => 2.50, 'stock' => $stock, 'active' => true]);
        CartItem::create(['user_id' => $user->id, 'product_id' => $product->id, 'quantity' => 2]);

        return [$user, $product];
    }

    public function test_guest_cannot_create_orders(): void
    {
        $this->postJson('/api/orders', $this->homeData())->assertUnauthorized();
    }

    public function test_cannot_order_with_an_empty_cart(): void
    {
        $this->actingAs(User::factory()->create());

        $this->postJson('/api/orders', $this->homeData())->assertStatus(422);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_home_order_is_created_from_the_cart(): void
    {
        [$user, $product] = $this->userWithCart();
        $this->actingAs($user);

        $this->postJson('/api/orders', $this->homeData())
            ->assertCreated()
            ->assertJsonPath('status', 'pending')
            ->assertJsonCount(1, 'items');

        // 2 × 2,50 = 5,00 + 3,50 de envío = 8,50
        $this->assertDatabaseHas('orders', [
            'user_id' => $user->id,
            'status' => 'pending',
            'delivery_method' => 'home',
            'shipping_cost' => 3.50,
            'total' => 8.50,
        ]);
        $this->assertDatabaseHas('order_items', [
            'product_id' => $product->id,
            'quantity' => 2,
            'unit_price' => 2.50,
        ]);

        // Todavía no se ha pagado: la cesta sigue y el stock no cambia
        $this->assertDatabaseCount('cart_items', 1);
        $this->assertSame(10, $product->fresh()->stock);
    }

    public function test_pickup_order_has_no_shipping_cost_or_address(): void
    {
        [$user] = $this->userWithCart();
        $this->actingAs($user);

        // Aunque llegue una dirección, en recogida no se guarda
        $this->postJson('/api/orders', ['delivery_method' => 'pickup', 'shipping_city' => 'Córdoba'])
            ->assertCreated();

        $this->assertDatabaseHas('orders', [
            'delivery_method' => 'pickup',
            'shipping_cost' => 0,
            'total' => 5.00,
            'shipping_city' => null,
        ]);
    }

    public function test_home_delivery_requires_an_address(): void
    {
        [$user] = $this->userWithCart();
        $this->actingAs($user);

        $this->postJson('/api/orders', ['delivery_method' => 'home'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['shipping_address', 'shipping_city', 'shipping_postal_code']);
    }

    public function test_cannot_order_more_than_the_stock(): void
    {
        [$user] = $this->userWithCart(stock: 1);   // hay 2 en la cesta y solo 1 en stock
        $this->actingAs($user);

        $this->postJson('/api/orders', $this->homeData())->assertStatus(422);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_a_price_change_does_not_alter_previous_orders(): void
    {
        [$user, $product] = $this->userWithCart();
        $this->actingAs($user);

        $orderId = $this->postJson('/api/orders', $this->homeData())->json('id');

        $product->update(['price' => 9.99]);

        $this->getJson("/api/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('items.0.unit_price', 2.5);
    }

    public function test_user_cannot_see_another_users_order(): void
    {
        [$user] = $this->userWithCart();
        $this->actingAs($user);
        $orderId = $this->postJson('/api/orders', $this->homeData())->json('id');

        $this->actingAs(User::factory()->create());

        $this->getJson("/api/orders/{$orderId}")->assertNotFound();
    }
}

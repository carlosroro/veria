<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    // Tarjeta válida que caduca dentro de dos años
    private function validCard(array $changes = []): array
    {
        return array_merge([
            'card_holder' => 'Lucía García',
            'card_number' => '4242 4242 4242 4242',
            'card_expiry' => '12/'.(date('y') + 2),
            'card_cvc' => '123',
        ], $changes);
    }

    // Usuario con sesión y un pedido pendiente de 2 unidades (stock inicial: 10)
    private function pendingOrder(): array
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['price' => 2.50, 'stock' => 10, 'active' => true]);
        CartItem::create(['user_id' => $user->id, 'product_id' => $product->id, 'quantity' => 2]);
        $this->actingAs($user);

        $orderId = $this->postJson('/api/orders', ['delivery_method' => 'pickup'])->json('id');

        return [Order::find($orderId), $product];
    }

    public function test_successful_payment_marks_the_order_as_paid(): void
    {
        [$order, $product] = $this->pendingOrder();

        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard())
            ->assertOk()
            ->assertJsonPath('status', 'paid');

        $order->refresh();
        $this->assertSame('paid', $order->status);
        $this->assertStringStartsWith('SIM-', $order->payment_id);

        // Se descuenta el stock y se vacía la cesta
        $this->assertSame(8, $product->fresh()->stock);
        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_rejected_card_cancels_the_order(): void
    {
        [$order, $product] = $this->pendingOrder();

        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard(['card_number' => '4200 0000 0000 0000']))
            ->assertStatus(402);

        $this->assertSame('cancelled', $order->fresh()->status);

        // Ni se descuenta stock ni se toca la cesta
        $this->assertSame(10, $product->fresh()->stock);
        $this->assertDatabaseCount('cart_items', 1);
    }

    public function test_invalid_card_number_keeps_the_order_pending(): void
    {
        [$order] = $this->pendingOrder();

        // Falla el algoritmo de Luhn (última cifra cambiada)
        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard(['card_number' => '4242 4242 4242 4241']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['card_number']);

        $this->assertSame('pending', $order->fresh()->status);
    }

    public function test_expired_card_is_not_accepted(): void
    {
        [$order] = $this->pendingOrder();

        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard(['card_expiry' => '01/20']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['card_expiry']);
    }

    public function test_an_order_cannot_be_paid_twice(): void
    {
        [$order, $product] = $this->pendingOrder();

        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard())->assertOk();
        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard())->assertStatus(422);

        // El stock solo se ha descontado una vez
        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_order_is_cancelled_if_stock_ran_out_before_paying(): void
    {
        [$order, $product] = $this->pendingOrder();

        // Otro cliente compra antes: quedan 1 y el pedido es de 2
        $product->update(['stock' => 1]);

        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard())
            ->assertStatus(409);

        $this->assertSame('cancelled', $order->fresh()->status);
        $this->assertSame(1, $product->fresh()->stock);
    }

    public function test_user_cannot_pay_another_users_order(): void
    {
        [$order] = $this->pendingOrder();

        $this->actingAs(User::factory()->create());

        $this->postJson("/api/orders/{$order->id}/pay", $this->validCard())->assertNotFound();
        $this->assertSame('pending', $order->fresh()->status);
    }
}

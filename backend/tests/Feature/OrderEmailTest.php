<?php

namespace Tests\Feature;

use App\Mail\OrderPaidMail;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class OrderEmailTest extends TestCase
{
    use RefreshDatabase;

    private function card(string $number = '4242 4242 4242 4242'): array
    {
        return [
            'card_holder' => 'Lucía García',
            'card_number' => $number,
            'card_expiry' => '12/'.(date('y') + 2),
            'card_cvc' => '123',
        ];
    }

    // Usuario con sesión y un pedido pendiente con un producto
    private function pendingOrder(): array
    {
        $user = User::factory()->create(['email' => 'lucia@veria.test']);
        $product = Product::factory()->create(['name' => 'Aceite de oliva', 'price' => 8.95, 'stock' => 10, 'active' => true]);
        CartItem::create(['user_id' => $user->id, 'product_id' => $product->id, 'quantity' => 2]);
        $this->actingAs($user);

        $orderId = $this->postJson('/api/orders', ['delivery_method' => 'pickup'])->json('id');

        return [$user, Order::find($orderId)];
    }

    public function test_paying_an_order_sends_the_confirmation_email(): void
    {
        Mail::fake();   // los correos no se envían: se guardan para comprobarlos
        [$user, $order] = $this->pendingOrder();

        $this->postJson("/api/orders/{$order->id}/pay", $this->card())->assertOk();

        Mail::assertSent(OrderPaidMail::class, function (OrderPaidMail $mail) use ($user, $order) {
            return $mail->hasTo($user->email) && $mail->order->is($order);
        });
    }

    public function test_the_email_shows_the_order_details(): void
    {
        [, $order] = $this->pendingOrder();
        $order->update(['status' => 'paid']);

        $html = (new OrderPaidMail($order))->render();

        $this->assertStringContainsString("#{$order->id}", $html);
        $this->assertStringContainsString('Aceite de oliva', $html);
        $this->assertStringContainsString('17,90 €', $html);   // 2 × 8,95
        $this->assertStringContainsString('Recogida en tienda', $html);
    }

    public function test_a_rejected_payment_does_not_send_any_email(): void
    {
        Mail::fake();
        [, $order] = $this->pendingOrder();

        $this->postJson("/api/orders/{$order->id}/pay", $this->card('4200 0000 0000 0000'))->assertStatus(402);

        Mail::assertNothingSent();
    }

    public function test_the_payment_is_completed_even_if_the_email_fails(): void
    {
        [, $order] = $this->pendingOrder();

        // Simula que el servidor de correo no responde
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('Servidor de correo caído'));

        $this->postJson("/api/orders/{$order->id}/pay", $this->card())
            ->assertOk()
            ->assertJsonPath('status', 'paid');
    }
}

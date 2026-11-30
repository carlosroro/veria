<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_the_cart(): void
    {
        $this->getJson('/api/cart')->assertUnauthorized();
    }

    public function test_user_can_add_a_product(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 10, 'active' => true]);
        $this->actingAs($user);

        $this->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 2])
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $product->id)
            ->assertJsonPath('0.quantity', 2);

        $this->assertDatabaseHas('cart_items', [
            'user_id' => $user->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);
    }

    public function test_adding_again_adds_up_without_exceeding_stock(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 3, 'active' => true]);
        $this->actingAs($user);

        $this->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 2]);
        $this->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 2])
            ->assertOk()
            ->assertJsonPath('0.quantity', 3);
    }

    public function test_cannot_add_inactive_or_out_of_stock_products(): void
    {
        $user = User::factory()->create();
        $inactive = Product::factory()->create(['stock' => 10, 'active' => false]);
        $outOfStock = Product::factory()->create(['stock' => 0, 'active' => true]);
        $this->actingAs($user);

        $this->postJson('/api/cart/items', ['product_id' => $inactive->id, 'quantity' => 1])
            ->assertStatus(422);
        $this->postJson('/api/cart/items', ['product_id' => $outOfStock->id, 'quantity' => 1])
            ->assertStatus(422);

        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_user_can_change_quantity_and_remove_a_product(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 5, 'active' => true]);
        CartItem::create(['user_id' => $user->id, 'product_id' => $product->id, 'quantity' => 1]);
        $this->actingAs($user);

        // Se piden 9 pero solo hay 5
        $this->patchJson("/api/cart/items/{$product->id}", ['quantity' => 9])
            ->assertOk()
            ->assertJsonPath('0.quantity', 5);

        $this->deleteJson("/api/cart/items/{$product->id}")
            ->assertOk()
            ->assertJsonCount(0);

        $this->assertDatabaseMissing('cart_items', ['user_id' => $user->id]);
    }

    public function test_merge_adds_guest_items_to_the_user_cart(): void
    {
        $user = User::factory()->create();
        $inBoth = Product::factory()->create(['stock' => 5, 'active' => true]);
        $onlyGuest = Product::factory()->create(['stock' => 10, 'active' => true]);
        CartItem::create(['user_id' => $user->id, 'product_id' => $inBoth->id, 'quantity' => 3]);
        $this->actingAs($user);

        $this->postJson('/api/cart/merge', ['items' => [
            ['product_id' => $inBoth->id, 'quantity' => 4],     // 3 + 4 = 7, pero solo hay 5
            ['product_id' => $onlyGuest->id, 'quantity' => 2],
            ['product_id' => 99999, 'quantity' => 1],           // ya no existe: se ignora
        ]])
            ->assertOk()
            ->assertJsonCount(2);

        $this->assertDatabaseHas('cart_items', ['product_id' => $inBoth->id, 'quantity' => 5]);
        $this->assertDatabaseHas('cart_items', ['product_id' => $onlyGuest->id, 'quantity' => 2]);
    }

    public function test_user_only_sees_their_own_cart(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $product = Product::factory()->create(['stock' => 5, 'active' => true]);
        CartItem::create(['user_id' => $other->id, 'product_id' => $product->id, 'quantity' => 2]);
        $this->actingAs($user);

        $this->getJson('/api/cart')
            ->assertOk()
            ->assertJsonCount(0);
    }
}

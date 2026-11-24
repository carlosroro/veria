<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

// Gestión de productos del panel de administración: /api/admin/products
class AdminProductTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $admin = User::factory()->create();
        $admin->role = 'admin';   // role no es rellenable: se asigna aparte
        $admin->save();

        return $admin;
    }

    // Pone el producto en un pedido de un cliente
    private function putInAnOrder(Product $product): void
    {
        $order = User::factory()->create()->orders()->create([
            'status' => 'paid',
            'delivery_method' => 'pickup',
            'shipping_cost' => 0,
            'total' => $product->price,
        ]);
        $order->items()->create(['product_id' => $product->id, 'quantity' => 1, 'unit_price' => $product->price]);
    }

    // ===== Permisos =====

    public function test_guests_and_normal_users_cannot_access(): void
    {
        $this->getJson('/api/admin/products')->assertUnauthorized();   // 401

        $this->actingAs(User::factory()->create())
            ->getJson('/api/admin/products')
            ->assertForbidden();   // 403
    }

    // ===== Listado =====

    public function test_admin_sees_inactive_products_too_with_their_order_count(): void
    {
        $sold = Product::factory()->create(['name' => 'Aceite']);
        Product::factory()->inactive()->create(['name' => 'Galletas']);
        $this->putInAnOrder($sold);

        $this->actingAs($this->admin())
            ->getJson('/api/admin/products')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.name', 'Aceite')          // orden alfabético
            ->assertJsonPath('0.order_items_count', 1)
            ->assertJsonPath('1.name', 'Galletas')
            ->assertJsonPath('1.active', false);
    }

    public function test_list_can_be_filtered_by_search_category_and_status(): void
    {
        $lacteos = Category::factory()->create(['slug' => 'lacteos']);
        Product::factory()->for($lacteos)->create(['name' => 'Leche entera']);
        Product::factory()->for($lacteos)->inactive()->create(['name' => 'Leche desnatada']);
        Product::factory()->create(['name' => 'Agua mineral']);
        $admin = $this->admin();

        $names = fn (string $url) => $this->actingAs($admin)->getJson($url)->assertOk()->json('*.name');

        $this->assertEqualsCanonicalizing(['Leche entera', 'Leche desnatada'], $names('/api/admin/products?search=leche'));
        $this->assertEqualsCanonicalizing(['Leche entera', 'Leche desnatada'], $names('/api/admin/products?category=lacteos'));
        $this->assertSame(['Leche desnatada'], $names('/api/admin/products?status=inactive'));
        $this->assertSame(['Leche entera'], $names('/api/admin/products?category=lacteos&status=active'));
    }

    // ===== Activar / desactivar =====

    public function test_admin_activates_and_deactivates_a_product(): void
    {
        $product = Product::factory()->create(['active' => true]);
        $admin = $this->admin();

        $this->actingAs($admin)
            ->patchJson("/api/admin/products/{$product->id}/active", ['active' => false])
            ->assertOk()
            ->assertJsonPath('active', false);
        $this->assertFalse($product->fresh()->active);

        $this->actingAs($admin)
            ->patchJson("/api/admin/products/{$product->id}/active", ['active' => true])
            ->assertOk()
            ->assertJsonPath('active', true);
    }

    public function test_active_value_is_required(): void
    {
        $product = Product::factory()->create();

        $this->actingAs($this->admin())
            ->patchJson("/api/admin/products/{$product->id}/active", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['active']);
    }

    // ===== Borrado =====

    public function test_a_product_without_orders_is_deleted_with_its_image(): void
    {
        Storage::fake('public');   // disco de pruebas: no toca las imágenes reales
        $path = 'products/foto-de-prueba.jpg';
        Storage::disk('public')->put($path, 'contenido de la imagen');
        $product = Product::factory()->create(['image' => $path]);

        $this->actingAs($this->admin())
            ->deleteJson("/api/admin/products/{$product->id}")
            ->assertNoContent();

        $this->assertModelMissing($product);
        Storage::disk('public')->assertMissing($path);
    }

    public function test_a_product_that_appears_in_an_order_cannot_be_deleted(): void
    {
        $product = Product::factory()->create();
        $this->putInAnOrder($product);

        $this->actingAs($this->admin())
            ->deleteJson("/api/admin/products/{$product->id}")
            ->assertConflict();   // 409

        $this->assertModelExists($product);
    }
}

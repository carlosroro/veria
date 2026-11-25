<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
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

    // ===== Alta y edición =====

    // Imagen PNG real de 1x1 píxel (no hace falta la extensión GD para crearla)
    private function fakeImage(string $name = 'foto.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent(
            $name,
            base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        );
    }

    private function validData(array $overrides = []): array
    {
        return array_merge([
            'category_id' => Category::factory()->create()->id,
            'name' => 'Aceite de oliva virgen extra',
            'slug' => '',
            'description' => 'Aceite de primera presión en frío.',
            'format' => '1 L',
            'price' => '8.95',
            'stock' => '25',
            'active' => '1',
        ], $overrides);
    }

    public function test_admin_sees_one_product_to_edit_it(): void
    {
        $product = Product::factory()->create(['name' => 'Arroz']);

        $this->actingAs($this->admin())
            ->getJson("/api/admin/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('name', 'Arroz')
            ->assertJsonPath('category.id', $product->category_id);
    }

    public function test_admin_creates_a_product_with_an_image(): void
    {
        Storage::fake('public');

        $response = $this->actingAs($this->admin())
            ->post('/api/admin/products', $this->validData(['image' => $this->fakeImage()]), ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('slug', 'aceite-de-oliva-virgen-extra')   // generado a partir del nombre
            ->assertJsonPath('price', '8.95')
            ->assertJsonPath('active', true);

        $product = Product::find($response->json('id'));
        $this->assertStringStartsWith('products/', $product->image);
        Storage::disk('public')->assertExists($product->image);
    }

    public function test_the_image_is_optional(): void
    {
        $this->actingAs($this->admin())
            ->postJson('/api/admin/products', $this->validData())
            ->assertCreated()
            ->assertJsonPath('image', null);
    }

    public function test_create_validates_the_fields(): void
    {
        Product::factory()->create(['slug' => 'repetido']);

        $this->actingAs($this->admin())
            ->postJson('/api/admin/products', [
                'category_id' => 999,
                'name' => '',
                'slug' => 'repetido',
                'price' => '-1',
                'stock' => '2.5',
                'active' => '1',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category_id', 'name', 'slug', 'price', 'stock']);
    }

    public function test_only_images_are_accepted(): void
    {
        $this->actingAs($this->admin())
            ->post('/api/admin/products', $this->validData([
                'image' => UploadedFile::fake()->createWithContent('notas.txt', 'esto no es una imagen'),
            ]), ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['image']);
    }

    public function test_admin_edits_a_product_and_replaces_its_image(): void
    {
        Storage::fake('public');
        $oldPath = 'products/antigua.jpg';
        Storage::disk('public')->put($oldPath, 'imagen antigua');
        $product = Product::factory()->create(['slug' => 'aceite', 'image' => $oldPath]);

        // Como hace el formulario: POST con _method=PUT para poder enviar el archivo
        $this->actingAs($this->admin())
            ->post("/api/admin/products/{$product->id}", $this->validData([
                '_method' => 'PUT',
                'slug' => 'aceite',          // puede repetir su propio slug
                'price' => '9.50',
                'active' => '0',
                'image' => $this->fakeImage(),
            ]), ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('price', '9.50')
            ->assertJsonPath('active', false);

        $product->refresh();
        $this->assertNotSame($oldPath, $product->image);
        Storage::disk('public')->assertExists($product->image);
        Storage::disk('public')->assertMissing($oldPath);   // la anterior se borra
    }

    public function test_editing_without_a_new_image_keeps_the_current_one(): void
    {
        $product = Product::factory()->create(['image' => 'products/actual.jpg']);

        $this->actingAs($this->admin())
            ->putJson("/api/admin/products/{$product->id}", $this->validData(['name' => 'Otro nombre']))
            ->assertOk()
            ->assertJsonPath('name', 'Otro nombre')
            ->assertJsonPath('image', 'products/actual.jpg');
    }

    public function test_normal_users_cannot_create_products(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/api/admin/products', $this->validData())
            ->assertForbidden();
    }
}

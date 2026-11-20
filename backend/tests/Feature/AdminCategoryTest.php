<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Gestión de categorías del panel de administración: /api/admin/categories
class AdminCategoryTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $admin = User::factory()->create();
        $admin->role = 'admin';   // role no es rellenable: se asigna aparte
        $admin->save();

        return $admin;
    }

    // ===== Permisos =====

    public function test_guests_cannot_access(): void
    {
        $this->getJson('/api/admin/categories')->assertUnauthorized();   // 401
    }

    public function test_normal_users_cannot_access(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson('/api/admin/categories')
            ->assertForbidden();   // 403
    }

    // ===== Listado =====

    public function test_admin_lists_categories_with_product_count(): void
    {
        $frutas = Category::factory()->create(['name' => 'Frutas', 'slug' => 'frutas']);
        Category::factory()->create(['name' => 'Bebidas', 'slug' => 'bebidas']);
        Product::factory()->count(2)->for($frutas)->create();
        Product::factory()->for($frutas)->inactive()->create();   // también cuentan los desactivados

        $this->actingAs($this->admin())
            ->getJson('/api/admin/categories')
            ->assertOk()
            ->assertJsonPath('0.name', 'Bebidas')   // orden alfabético
            ->assertJsonPath('0.products_count', 0)
            ->assertJsonPath('1.name', 'Frutas')
            ->assertJsonPath('1.products_count', 3);
    }

    // ===== Alta =====

    public function test_admin_creates_a_category_and_the_slug_is_generated(): void
    {
        $this->actingAs($this->admin())
            ->postJson('/api/admin/categories', ['name' => 'Frutos secos'])
            ->assertCreated()
            ->assertJsonPath('slug', 'frutos-secos');

        $this->assertDatabaseHas('categories', ['name' => 'Frutos secos', 'slug' => 'frutos-secos']);
    }

    public function test_written_slug_is_normalized(): void
    {
        $this->actingAs($this->admin())
            ->postJson('/api/admin/categories', ['name' => 'Congelados', 'slug' => 'Mis Congelados!'])
            ->assertCreated()
            ->assertJsonPath('slug', 'mis-congelados');
    }

    public function test_name_is_required(): void
    {
        $this->actingAs($this->admin())
            ->postJson('/api/admin/categories', ['name' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    public function test_slug_must_be_unique(): void
    {
        Category::factory()->create(['name' => 'Frutas', 'slug' => 'frutas']);

        $this->actingAs($this->admin())
            ->postJson('/api/admin/categories', ['name' => 'Frutas'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['slug']);
    }

    // ===== Edición =====

    public function test_admin_updates_a_category_keeping_its_own_slug(): void
    {
        $category = Category::factory()->create(['name' => 'Frutas', 'slug' => 'frutas']);

        $this->actingAs($this->admin())
            ->putJson("/api/admin/categories/{$category->id}", ['name' => 'Frutas frescas', 'slug' => 'frutas'])
            ->assertOk()
            ->assertJsonPath('name', 'Frutas frescas');

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Frutas frescas']);
    }

    // ===== Borrado =====

    public function test_admin_deletes_an_empty_category(): void
    {
        $category = Category::factory()->create();

        $this->actingAs($this->admin())
            ->deleteJson("/api/admin/categories/{$category->id}")
            ->assertNoContent();

        $this->assertModelMissing($category);
    }

    public function test_a_category_with_products_cannot_be_deleted(): void
    {
        $category = Category::factory()->create();
        Product::factory()->for($category)->create();

        $this->actingAs($this->admin())
            ->deleteJson("/api/admin/categories/{$category->id}")
            ->assertConflict();   // 409

        $this->assertModelExists($category);
    }
}

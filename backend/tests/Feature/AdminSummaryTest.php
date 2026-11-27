<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Pantalla de entrada del panel: /api/admin/summary
class AdminSummaryTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $admin = User::factory()->create();
        $admin->role = 'admin';   // role no es rellenable: se asigna aparte
        $admin->save();

        return $admin;
    }

    public function test_guests_and_normal_users_cannot_see_the_summary(): void
    {
        $this->getJson('/api/admin/summary')->assertUnauthorized();   // 401

        $this->actingAs(User::factory()->create())
            ->getJson('/api/admin/summary')
            ->assertForbidden();   // 403
    }

    public function test_summary_counts_the_catalog(): void
    {
        $category = Category::factory()->create();
        Category::factory()->create();   // una categoría sin productos también cuenta

        Product::factory()->for($category)->count(3)->create(['stock' => 50]);
        Product::factory()->for($category)->outOfStock()->create();
        Product::factory()->for($category)->inactive()->create(['stock' => 20]);
        Product::factory()->for($category)->inactive()->outOfStock()->create();   // desactivado: no cuenta como "sin stock"

        $this->actingAs($this->admin())
            ->getJson('/api/admin/summary')
            ->assertOk()
            ->assertJsonPath('stats.active_products', 4)
            ->assertJsonPath('stats.inactive_products', 2)
            ->assertJsonPath('stats.out_of_stock', 1)
            ->assertJsonPath('stats.categories', 2);
    }

    public function test_low_stock_lists_active_products_with_the_least_stock_first(): void
    {
        Product::factory()->create(['name' => 'Yogur', 'stock' => 3]);
        Product::factory()->create(['name' => 'Tomate', 'stock' => 0]);
        Product::factory()->create(['name' => 'Queso', 'stock' => 5]);
        Product::factory()->create(['name' => 'Leche', 'stock' => 6]);                    // no es poco stock
        Product::factory()->inactive()->create(['name' => 'Galletas', 'stock' => 1]);     // desactivado

        $response = $this->actingAs($this->admin())
            ->getJson('/api/admin/summary')
            ->assertOk()
            ->assertJsonPath('low_stock.0.category.name', Product::where('name', 'Tomate')->first()->category->name);

        $this->assertSame(['Tomate', 'Yogur', 'Queso'], $response->json('low_stock.*.name'));
    }

    public function test_low_stock_shows_at_most_five_products(): void
    {
        Product::factory()->count(7)->create(['stock' => 2]);

        $this->actingAs($this->admin())
            ->getJson('/api/admin/summary')
            ->assertOk()
            ->assertJsonCount(5, 'low_stock');
    }
}

<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Búsqueda (?search=) y ordenación (?sort=) del catálogo: GET /api/products
class ProductSearchSortTest extends TestCase
{
    use RefreshDatabase;  // cada test empieza con la base de datos vacía

    private Category $lacteos;
    private Category $bebidas;

    protected function setUp(): void
    {
        parent::setUp();

        $this->lacteos = Category::factory()->create(['name' => 'Lácteos', 'slug' => 'lacteos']);
        $this->bebidas = Category::factory()->create(['name' => 'Bebidas', 'slug' => 'bebidas']);

        Product::factory()->for($this->lacteos)->create(['name' => 'Leche entera', 'slug' => 'leche-entera', 'price' => 5.94]);
        Product::factory()->for($this->lacteos)->create(['name' => 'Yogur natural', 'slug' => 'yogur-natural', 'price' => 1.25]);
        Product::factory()->for($this->bebidas)->create(['name' => 'Agua mineral', 'slug' => 'agua-mineral', 'price' => 2.10]);
        Product::factory()->for($this->bebidas)->create(['name' => 'Batido de leche', 'slug' => 'batido-de-leche', 'price' => 1.80]);
        Product::factory()->for($this->lacteos)->inactive()->create(['name' => 'Leche desnatada', 'slug' => 'leche-desnatada', 'price' => 1.00]);
    }

    // Nombres de los productos devueltos, en orden
    private function names(string $url): array
    {
        return $this->getJson($url)->assertOk()->json('*.name');
    }

    public function test_search_finds_products_by_part_of_the_name(): void
    {
        $names = $this->names('/api/products?search=leche');

        $this->assertEqualsCanonicalizing(['Leche entera', 'Batido de leche'], $names);
    }

    public function test_search_ignores_upper_and_lower_case(): void
    {
        $this->assertEqualsCanonicalizing(['Leche entera', 'Batido de leche'], $this->names('/api/products?search=LECHE'));
    }

    public function test_search_does_not_return_inactive_products(): void
    {
        $this->assertNotContains('Leche desnatada', $this->names('/api/products?search=leche'));
    }

    public function test_search_without_results_returns_an_empty_list(): void
    {
        $this->getJson('/api/products?search=chocolate')->assertOk()->assertExactJson([]);
    }

    public function test_sort_by_name_ascending_and_descending(): void
    {
        $expected = ['Agua mineral', 'Batido de leche', 'Leche entera', 'Yogur natural'];

        $this->assertSame($expected, $this->names('/api/products?sort=name_asc'));
        $this->assertSame(array_reverse($expected), $this->names('/api/products?sort=name_desc'));
    }

    public function test_sort_by_price_ascending_and_descending(): void
    {
        $expected = ['Yogur natural', 'Batido de leche', 'Agua mineral', 'Leche entera'];  // 1,25 · 1,80 · 2,10 · 5,94

        $this->assertSame($expected, $this->names('/api/products?sort=price_asc'));
        $this->assertSame(array_reverse($expected), $this->names('/api/products?sort=price_desc'));
    }

    public function test_invalid_sort_falls_back_to_the_default_order(): void
    {
        $default = $this->names('/api/products');

        $this->assertSame($default, $this->names('/api/products?sort=password'));
        $this->assertSame($default, $this->names('/api/products?sort[]=name_asc'));
        $this->getJson('/api/products?search[]=leche')->assertOk();
    }

    public function test_search_category_and_sort_can_be_combined(): void
    {
        $names = $this->names('/api/products?categories=lacteos&search=a&sort=price_desc');

        $this->assertSame(['Leche entera', 'Yogur natural'], $names);
    }
}

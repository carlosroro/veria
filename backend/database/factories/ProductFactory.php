<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * Genera productos inventados (útil para tests).
 *
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = ucfirst(fake()->unique()->words(3, true));

        return [
            'category_id' => Category::factory(), // crea una categoría si no se indica ninguna
            'name' => $name,
            'slug' => Str::slug($name),
            'description' => fake()->sentence(12),
            'format' => fake()->randomElement(['1 kg', '500 g', '1 L', 'pack 6 x 1 L', '250 g', '12 uds']),
            'price' => fake()->randomFloat(2, 0.5, 15),
            'stock' => fake()->numberBetween(0, 200),
            'image' => null,
            'active' => true,
        ];
    }

    /**
     * Producto desactivado: no aparece en la tienda.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'active' => false,
        ]);
    }

    /**
     * Producto sin stock.
     */
    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'stock' => 0,
        ]);
    }
}

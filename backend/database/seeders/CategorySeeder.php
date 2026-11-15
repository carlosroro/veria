<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    // Categorías del supermercado. El slug es el que usa la API: ?categories=frutas,lacteos
    public const CATEGORIES = [
        'frutas' => 'Frutas',
        'verduras' => 'Verduras',
        'lacteos' => 'Lácteos',
        'carne' => 'Carne',
        'panaderia' => 'Panadería',
        'bebidas' => 'Bebidas',
        'despensa' => 'Despensa',
    ];

    public function run(): void
    {
        foreach (self::CATEGORIES as $slug => $name) {
            Category::create([
                'name' => $name,
                'slug' => $slug,
            ]);
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    // Productos por slug de categoría: [nombre, descripción, formato, precio, stock]
    private const PRODUCTS = [
        'frutas' => [
            ['Plátano de Canarias', 'Plátano de Canarias IGP, dulce y aromático.', '1 kg', 2.49, 120],
            ['Manzana Golden', 'Manzana Golden crujiente, ideal para comer sola o en postres.', '1 kg', 1.99, 150],
            ['Naranja de zumo', 'Naranja de Valencia, muy jugosa, perfecta para zumo.', 'malla 2 kg', 2.79, 80],
            ['Fresas', 'Fresas de Huelva de temporada.', '500 g', 2.95, 60],
            ['Aguacate', 'Aguacate Hass listo para consumir.', '2 uds', 2.69, 45],
        ],
        'verduras' => [
            ['Tomate pera', 'Tomate pera de huerta, ideal para ensaladas y salsas.', '1 kg', 2.19, 90],
            ['Lechuga iceberg', 'Lechuga iceberg fresca y crujiente.', '1 ud', 0.99, 70],
            ['Patata', 'Patata nacional para freír y guisar.', 'malla 3 kg', 3.49, 100],
            ['Cebolla', 'Cebolla dulce de uso diario en la cocina.', 'malla 1 kg', 1.29, 110],
            ['Pimiento rojo', 'Pimiento rojo carnoso, para asar o saltear.', '500 g', 1.85, 55],
        ],
        'lacteos' => [
            ['Leche entera', 'Leche entera de vaca UHT.', 'pack 6 x 1 L', 5.94, 200],
            ['Leche semidesnatada', 'Leche semidesnatada de vaca UHT.', 'pack 6 x 1 L', 5.70, 180],
            ['Yogur natural', 'Yogur natural sin azúcares añadidos.', 'pack 4 x 125 g', 1.25, 140],
            ['Queso curado', 'Queso curado de oveja, madurado 6 meses.', '250 g', 4.35, 40],
            ['Mantequilla', 'Mantequilla sin sal elaborada con nata fresca.', '250 g', 2.59, 65],
        ],
        'carne' => [
            ['Pechuga de pollo', 'Filetes de pechuga de pollo frescos.', '500 g', 4.25, 50],
            ['Carne picada mixta', 'Carne picada de vacuno y cerdo.', '500 g', 3.99, 45],
            ['Lomo de cerdo', 'Lomo de cerdo fileteado.', '500 g', 4.79, 35],
            ['Hamburguesas de ternera', 'Hamburguesas 100% ternera.', '4 uds', 4.50, 30],
        ],
        'panaderia' => [
            ['Barra de pan', 'Barra de pan del día, horneada en tienda.', '250 g', 0.65, 150],
            ['Pan de molde integral', 'Pan de molde integral sin corteza.', '460 g', 1.89, 75],
            ['Croissants', 'Croissants de mantequilla.', 'pack 6 uds', 2.49, 40],
            ['Magdalenas', 'Magdalenas tradicionales.', 'pack 12 uds', 1.95, 60],
        ],
        'bebidas' => [
            ['Agua mineral', 'Agua mineral natural de manantial.', 'pack 6 x 1,5 L', 2.10, 160],
            ['Zumo de naranja', 'Zumo de naranja 100% exprimido.', '1 L', 2.35, 70],
            ['Refresco de cola', 'Refresco de cola con gas.', 'pack 6 x 330 ml', 3.99, 90],
            ['Café molido', 'Café molido natural, tueste medio.', '250 g', 3.15, 55],
            ['Té verde', 'Té verde en bolsitas.', '20 bolsitas', 1.75, 0], // sin stock, para probar el caso
        ],
        'despensa' => [
            ['Aceite de oliva virgen extra', 'Aceite de oliva virgen extra de primera presión en frío.', '1 L', 8.95, 85],
            ['Arroz redondo', 'Arroz redondo, ideal para paellas.', '1 kg', 1.49, 120],
            ['Macarrones', 'Macarrones de sémola de trigo duro.', '500 g', 0.89, 140],
            ['Lentejas', 'Lentejas pardinas.', '1 kg', 2.15, 75],
            ['Atún en aceite de oliva', 'Atún claro en aceite de oliva.', 'pack 3 x 80 g', 3.45, 95],
        ],
    ];

    public function run(): void
    {
        $categories = Category::pluck('id', 'slug'); // ['frutas' => 1, 'verduras' => 2, ...]

        // Empieza con la carpeta de imágenes de productos vacía (igual que la base de datos)
        Storage::disk('public')->deleteDirectory('products');

        foreach (self::PRODUCTS as $categorySlug => $products) {
            foreach ($products as [$name, $description, $format, $price, $stock]) {
                $slug = Str::slug($name);

                Product::create([
                    'category_id' => $categories[$categorySlug],
                    'name' => $name,
                    'slug' => $slug,
                    'description' => $description,
                    'format' => $format,
                    'price' => $price,
                    'stock' => $stock,
                    'image' => $this->copyImage($slug),
                    'active' => true,
                ]);
            }
        }

        // Producto descatalogado: no debe salir en la API (solo devuelve productos activos)
        Product::create([
            'category_id' => $categories['despensa'],
            'name' => 'Galletas María (descatalogado)',
            'slug' => 'galletas-maria-descatalogado',
            'description' => 'Producto desactivado para comprobar que no aparece en la tienda.',
            'format' => '800 g',
            'price' => 1.60,
            'stock' => 20,
            'image' => $this->copyImage('galletas-maria-descatalogado'),
            'active' => false,
        ]);
    }

    /**
     * Copia la foto del producto (database/seeders/images/{slug}.jpg) al disco público,
     * donde también guardará las suyas el panel de administración.
     * Devuelve la ruta para la columna 'image' (products/{slug}.jpg), o null si no hay foto.
     */
    private function copyImage(string $slug): ?string
    {
        $source = database_path("seeders/images/{$slug}.jpg");

        if (! File::exists($source)) {
            return null;
        }

        $path = "products/{$slug}.jpg";
        Storage::disk('public')->put($path, File::get($source));

        return $path;
    }
}

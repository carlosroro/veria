<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

// Pantalla de entrada del panel de administración (GET /api/admin/summary)
class SummaryController extends Controller
{
    // A partir de aquí se considera que a un producto le queda poco stock
    // (el mismo límite que marca en naranja la lista de productos)
    public const LOW_STOCK = 5;

    // Cuántos productos se muestran en la tabla "Productos con poco stock"
    private const LOW_STOCK_ROWS = 5;

    public function __invoke(): JsonResponse
    {
        // Solo cuentan los productos activos: los desactivados no se ven en la tienda
        $lowStock = Product::with('category:id,name,slug')
            ->where('active', true)
            ->where('stock', '<=', self::LOW_STOCK)
            ->orderBy('stock')
            ->orderBy('name')
            ->limit(self::LOW_STOCK_ROWS)
            ->get(['id', 'category_id', 'name', 'slug', 'format', 'stock', 'image']);

        return response()->json([
            'stats' => [
                'active_products' => Product::where('active', true)->count(),
                'inactive_products' => Product::where('active', false)->count(),
                'out_of_stock' => Product::where('active', true)->where('stock', 0)->count(),
                'categories' => Category::count(),
            ],
            'low_stock' => $lowStock,
            'low_stock_limit' => self::LOW_STOCK,
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    // GET /api/products → catálogo (solo productos activos)
    public function index(Request $request)
    {
        $query = Product::with('category:id,name,slug')  // incluye su categoría en la misma consulta
            ->where('active', true)                      // regla del plan: solo productos activos
            ->latest()->latest('id');                                  // los más recientes primero; si la fecha
                                                                       // coincide, desempata el id más alto

        // ?categories=frutas,lacteos → productos de cualquiera de esas categorías
        if ($request->filled('categories')) {
            $slugs = explode(',', $request->query('categories'));
            $query->whereHas('category', fn ($q) => $q->whereIn('slug', $slugs));
        }

        // ?limit=8 → solo los N últimos (para la portada). Máximo 50
        if ($request->filled('limit')) {
            $query->limit(min((int) $request->query('limit'), 50));
        }

        return $query->get();
    }

    // GET /api/products/{slug} → detalle de un producto activo
    public function show(string $slug)
    {
        return Product::with('category:id,name,slug')
            ->where('active', true)
            ->where('slug', $slug)
            ->firstOrFail();   // si no existe o está desactivado → error 404
    }
}

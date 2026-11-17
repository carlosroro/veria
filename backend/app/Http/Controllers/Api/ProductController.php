<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    // Ordenaciones permitidas en ?sort= → [columna, dirección]
    private const SORTS = [
        'name_asc'   => ['name', 'asc'],
        'name_desc'  => ['name', 'desc'],
        'price_asc'  => ['price', 'asc'],
        'price_desc' => ['price', 'desc'],
    ];

    // GET /api/products → catálogo (solo productos activos)
    public function index(Request $request)
    {
        $query = Product::with('category:id,name,slug')  // incluye su categoría en la misma consulta
            ->where('active', true);                     // regla del plan: solo productos activos

        // ?categories=frutas,lacteos → productos de cualquiera de esas categorías
        if ($request->filled('categories')) {
            $slugs = explode(',', $request->query('categories'));
            $query->whereHas('category', fn ($q) => $q->whereIn('slug', $slugs));
        }

        // ?search=leche → productos cuyo nombre contiene el texto
        $search = $request->query('search');
        if (is_string($search) && trim($search) !== '') {
            // % y _ son comodines en LIKE: se escapan para buscarlos como texto normal
            $search = addcslashes(trim($search), '%_\\');
            $query->where('name', 'like', "%{$search}%");
        }

        // ?sort=price_asc → orden elegido (solo los de SORTS; si no, el de por defecto)
        $sortKey = $request->query('sort');
        $sort = is_string($sortKey) ? (self::SORTS[$sortKey] ?? null) : null;
        if ($sort) {
            [$column, $direction] = $sort;
            $query->orderBy($column, $direction)->orderBy('id');  // el id desempata
        } else {
            $query->latest()->latest('id');  // por defecto: los más recientes primero;
                                             // si la fecha coincide, desempata el id más alto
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

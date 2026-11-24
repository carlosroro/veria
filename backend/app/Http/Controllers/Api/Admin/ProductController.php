<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

// Gestión de productos del panel de administración (rutas /api/admin/products)
class ProductController extends Controller
{
    // GET /api/admin/products → todos, también los desactivados
    // Filtros opcionales: ?search=leche  ?category=lacteos  ?status=active|inactive
    public function index(Request $request): JsonResponse
    {
        $query = Product::with('category:id,name,slug')
            ->withCount('orderItems');   // order_items_count: en cuántas líneas de pedido aparece

        $search = $request->query('search');
        if (is_string($search) && trim($search) !== '') {
            // % y _ son comodines en LIKE: se escapan para buscarlos como texto normal
            $query->where('name', 'like', '%'.addcslashes(trim($search), '%_\\').'%');
        }

        $category = $request->query('category');
        if (is_string($category) && $category !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        }

        $status = $request->query('status');
        if ($status === 'active' || $status === 'inactive') {
            $query->where('active', $status === 'active');
        }

        return response()->json($query->orderBy('name')->get());
    }

    // PATCH /api/admin/products/{product}/active → activar o desactivar
    public function updateActive(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'active' => ['required', 'boolean'],
        ], [
            'active.required' => 'Indica si el producto debe estar activo.',
            'active.boolean' => 'El valor de "activo" no es válido.',
        ]);

        $product->update(['active' => $data['active']]);

        return response()->json($product->load('category:id,name,slug')->loadCount('orderItems'));
    }

    // DELETE /api/admin/products/{product}
    public function destroy(Product $product): Response|JsonResponse
    {
        // Regla del plan: un producto que ya aparece en algún pedido no se borra, solo se desactiva
        // (además, la clave foránea de order_items no lo permitiría)
        if ($product->orderItems()->exists()) {
            return response()->json([
                'message' => 'Este producto aparece en algún pedido: no se puede borrar, solo desactivar.',
            ], 409);   // 409 Conflict
        }

        $image = $product->image;
        $product->delete();   // sus líneas de cesta se borran solas (cascadeOnDelete)

        // Su imagen ya no la usa nadie: se borra del disco público
        if ($image) {
            Storage::disk('public')->delete($image);
        }

        return response()->noContent();   // 204
    }
}

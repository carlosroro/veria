<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

// Gestión de categorías del panel de administración (rutas /api/admin/categories)
class CategoryController extends Controller
{
    // GET /api/admin/categories → todas, con cuántos productos tiene cada una
    public function index(): JsonResponse
    {
        $categories = Category::withCount('products')   // añade products_count (activos y desactivados)
            ->orderBy('name')
            ->get();

        return response()->json($categories);
    }

    // POST /api/admin/categories
    public function store(Request $request): JsonResponse
    {
        $category = Category::create($this->validated($request));

        return response()->json($category->loadCount('products'), 201);
    }

    // PUT /api/admin/categories/{category}
    public function update(Request $request, Category $category): JsonResponse
    {
        $category->update($this->validated($request, $category));

        return response()->json($category->loadCount('products'));
    }

    // DELETE /api/admin/categories/{category}
    public function destroy(Category $category): Response|JsonResponse
    {
        // Regla del plan: solo se borran las categorías sin productos
        // (además, la clave foránea de products no lo permitiría)
        if ($category->products()->exists()) {
            return response()->json([
                'message' => 'No se puede borrar una categoría que tiene productos.',
            ], 409);   // 409 Conflict
        }

        $category->delete();

        return response()->noContent();   // 204
    }

    /**
     * Valida nombre y slug. Si el slug viene vacío, se genera a partir del nombre
     * ("Frutos secos" → "frutos-secos"). Al editar, el slug puede repetir el suyo propio.
     */
    private function validated(Request $request, ?Category $category = null): array
    {
        $request->merge([
            'slug' => Str::slug($request->input('slug') ?: $request->input('name', '')),
        ]);

        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => [
                'required', 'string', 'max:255',
                Rule::unique('categories', 'slug')->ignore($category?->id),
            ],
        ], [
            'name.required' => 'Escribe el nombre de la categoría.',
            'name.max' => 'El nombre no puede tener más de 255 caracteres.',
            'slug.required' => 'El slug no puede quedar vacío.',
            'slug.unique' => 'Ya existe una categoría con ese slug.',
        ]);
    }
}

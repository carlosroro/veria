<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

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

    // GET /api/admin/products/{product} → datos para rellenar el formulario de edición
    public function show(Product $product): JsonResponse
    {
        return response()->json($product->load('category:id,name,slug'));
    }

    // POST /api/admin/products (multipart/form-data: puede llevar la imagen)
    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('products', 'public');
        }

        $product = Product::create($data);

        return response()->json($product->load('category:id,name,slug'), 201);
    }

    // PUT /api/admin/products/{product}
    // El formulario lo envía como POST con _method=PUT, porque PHP no lee archivos en un PUT
    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $this->validated($request, $product);

        // Imagen nueva: se guarda y se borra la anterior del disco
        if ($request->hasFile('image')) {
            $oldImage = $product->image;
            $data['image'] = $request->file('image')->store('products', 'public');

            if ($oldImage) {
                Storage::disk('public')->delete($oldImage);
            }
        }

        $product->update($data);

        return response()->json($product->load('category:id,name,slug'));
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

    /**
     * Valida los campos del formulario. Si el slug viene vacío, se genera a partir del nombre
     * ("Leche entera" → "leche-entera"). Al editar, el slug puede repetir el suyo propio.
     * La imagen es opcional: si no se envía, se conserva la que ya tenía.
     */
    private function validated(Request $request, ?Product $product = null): array
    {
        $request->merge([
            'slug' => Str::slug($request->input('slug') ?: $request->input('name', '')),
        ]);

        $data = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => [
                'required', 'string', 'max:255',
                Rule::unique('products', 'slug')->ignore($product?->id),
            ],
            'description' => ['nullable', 'string', 'max:5000'],
            'format' => ['nullable', 'string', 'max:50'],
            'price' => ['required', 'numeric', 'min:0', 'max:999999.99', 'decimal:0,2'],
            'stock' => ['required', 'integer', 'min:0'],
            'active' => ['required', 'boolean'],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],   // máx. 2 MB
        ], [
            'category_id.required' => 'Elige una categoría.',
            'category_id.exists' => 'La categoría elegida no existe.',
            'name.required' => 'Escribe el nombre del producto.',
            'name.max' => 'El nombre no puede tener más de 255 caracteres.',
            'slug.required' => 'El slug no puede quedar vacío.',
            'slug.unique' => 'Ya existe un producto con ese slug.',
            'description.max' => 'La descripción no puede tener más de 5000 caracteres.',
            'format.max' => 'El formato no puede tener más de 50 caracteres.',
            'price.required' => 'Indica el precio.',
            'price.numeric' => 'El precio debe ser un número.',
            'price.min' => 'El precio no puede ser negativo.',
            'price.max' => 'El precio es demasiado alto.',
            'price.decimal' => 'El precio puede tener como mucho 2 decimales.',
            'stock.required' => 'Indica el stock.',
            'stock.integer' => 'El stock debe ser un número entero.',
            'stock.min' => 'El stock no puede ser negativo.',
            'active.required' => 'Indica si el producto debe estar activo.',
            'active.boolean' => 'El valor de "activo" no es válido.',
            'image.file' => 'La imagen no se ha subido bien.',
            'image.mimes' => 'La imagen debe ser JPG, PNG o WEBP.',
            'image.max' => 'La imagen no puede pesar más de 2 MB.',
        ]);

        unset($data['image']);   // el archivo se guarda aparte, en store() y update()

        return $data;
    }
}

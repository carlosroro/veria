<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id', 'name', 'slug', 'description',
        'format', 'price', 'stock', 'image', 'active'
    ];

    // Se añade al JSON de la API junto al resto de campos
    protected $appends = ['image_url'];

    // 'image' guarda la ruta dentro del disco público (products/aceite.jpg);
    // 'image_url' es la dirección para el navegador (/storage/products/aceite.jpg)
    protected function imageUrl(): Attribute
    {
        return Attribute::get(fn () => $this->image ? '/storage/'.$this->image : null);
    }

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2', // Siempre con dos decimales
            'active' => 'boolean',  // true/false en vez de 1/0
        ];
    }

    // Un producto pertenece a una categoría
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    // Líneas de pedido en las que aparece (si tiene alguna, no se puede borrar)
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}

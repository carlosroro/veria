<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id', 'name', 'slug', 'description',
        'format', 'price', 'stock', 'image', 'active'
    ];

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
}

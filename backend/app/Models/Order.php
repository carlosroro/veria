<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'user_id', 'status', 'delivery_method',
        'shipping_address', 'shipping_city', 'shipping_postal_code',
        'shipping_cost', 'total', 'payment_id',
    ];

    protected function casts(): array
    {
        return [
            'shipping_cost' => 'decimal:2',
            'total'         => 'decimal:2',
        ];
    }

    // Un pedido pertenece a un usuario
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Un pedido tiene muchas líneas
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}

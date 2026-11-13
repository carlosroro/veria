<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

// 'role' NO se incluye a propósito: si fuera rellenable, alguien podría
// registrarse como admin enviando role=admin en el formulario
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // Un usuario tiene muchos pedidos
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    // Un usuario tiene muchas líneas en su cesta
    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    // Comprueba si el usuario es administrador
    public function isAdmin(): bool
    {
        return $this->role === "admin";
    }
}

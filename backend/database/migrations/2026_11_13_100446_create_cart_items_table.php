<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();

            // Si se borra el usuario, se borra su cesta
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // Si se borra un producto (solo posible si nunca se ha pedido),
            // desaparece también de las cestas
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();

            $table->unsignedInteger('quantity')->default(1);
            $table->timestamps();

            // Un producto aparece una sola vez en la cesta de cada usuario:
            // si se añade otra vez, se suma la cantidad en vez de crear otra fila
            $table->unique(['user_id', 'product_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cart_items');
    }
};

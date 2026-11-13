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
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();

            // Si se borra el pedido, se borran sus líneas (no tienen sentido sin él)
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();

            // No se puede borrar un producto que aparezca en algún pedido:
            // esos productos solo se desactivan (active = false)
            $table->foreignId('product_id')->constrained()->restrictOnDelete();

            $table->unsignedInteger('quantity');

            // Precio en el momento de la compra: si el producto cambia de precio,
            // los pedidos antiguos conservan el precio que se pagó
            $table->decimal('unit_price', 8, 2);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};

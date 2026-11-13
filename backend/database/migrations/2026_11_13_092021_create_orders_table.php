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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();

            // enum: la BBDD solo acepta estos valores y rechaza cualquier otro
            $table->enum('status', ['pending', 'paid', 'cancelled'])->default('pending');
            $table->enum('delivery_method', ['home', 'pickup']);

            // Dirección nullable: en recogida en tienda no hay dirección.
            // Que sea obligatoria en envío a domicilio se valida en el controlador, no en la BBDD
            $table->string('shipping_address')->nullable();
            $table->string('shipping_city')->nullable();
            $table->string('shipping_postal_code', 10)->nullable();

            $table->decimal('shipping_cost', 8, 2)->default(0);     // 0 en recogida
            $table->decimal('total', 8, 2);                         // productos + envío
            $table->string('payment_id')->nullable();               // id del pago simulado
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};

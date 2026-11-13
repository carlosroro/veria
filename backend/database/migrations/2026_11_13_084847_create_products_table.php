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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')              // bigint unsigned
                ->constrained()                           // FK(clave foránea) a categories.id (lo deduce del nombre category_id que apunta a categories.id)
                ->restrictOnDelete();                     // no deja borrar una categoría con productos
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('format', 50)->nullable();     // "1 kg", "pack 6 x 1 L"...
            $table->decimal('price', 8, 2);               // hasta 999.999,99
            $table->unsignedInteger('stock')->default(0); // sin negativos
            $table->string('image')->nullable();          // ruta del archivo, no la imagen
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};

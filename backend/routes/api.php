<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Admin\SummaryController as AdminSummaryController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;

// Catálogo (público)
Route::get('/categories', [CategoryController::class, 'index']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

// ===== Autenticación (sesión con cookies de Sanctum) =====
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:6,1');   // máximo 6 intentos por minuto: frena ataques de fuerza bruta

// Recuperar la contraseña: se pide el enlace por correo y luego se elige una nueva
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])
    ->middleware('throttle:6,1');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])
    ->middleware('throttle:6,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', fn (Request $request) => $request->user());
    Route::post('/logout', [AuthController::class, 'logout']);

    // ===== Cesta del usuario (tabla cart_items) =====
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart/items', [CartController::class, 'store']);
    Route::patch('/cart/items/{product}', [CartController::class, 'update']);
    Route::delete('/cart/items/{product}', [CartController::class, 'destroy']);
    Route::post('/cart/merge', [CartController::class, 'merge']);

    // ===== Pedidos =====
    Route::get('/orders', [OrderController::class, 'index']);   // Mis pedidos
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);

    // ===== Pago =====
    Route::post('/orders/{order}/pay', [PaymentController::class, 'store']);
});

// ===== Panel de administración: solo role = admin =====
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    // Resumen: cifras del catálogo y productos con poco stock
    Route::get('/summary', AdminSummaryController::class);

    // Categorías: listado, alta, edición y borrado (solo si no tienen productos)
    Route::apiResource('categories', AdminCategoryController::class)->except('show');

    // Productos: listado (también los desactivados), alta y edición con imagen,
    // activar/desactivar y borrado (solo si no aparecen en ningún pedido)
    Route::get('/products', [AdminProductController::class, 'index']);
    Route::post('/products', [AdminProductController::class, 'store']);
    Route::get('/products/{product}', [AdminProductController::class, 'show']);
    Route::put('/products/{product}', [AdminProductController::class, 'update']);
    Route::patch('/products/{product}/active', [AdminProductController::class, 'updateActive']);
    Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);
});

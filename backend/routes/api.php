<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;

// Catálogo (público)
Route::get('/categories', [CategoryController::class, 'index']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

// ===== Autenticación (sesión con cookies de Sanctum) =====
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:6,1');   // máximo 6 intentos por minuto: frena ataques de fuerza bruta

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', fn (Request $request) => $request->user());
    Route::post('/logout', [AuthController::class, 'logout']);
});

// ===== Panel de administración: solo role = admin =====
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    // Aquí irán las rutas del panel
});

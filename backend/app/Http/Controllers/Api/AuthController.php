<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // POST /api/register
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],   // confirmed: exige password_confirmation igual
        ], [
            'name.required' => 'Escribe tu nombre.',
            'email.required' => 'Escribe tu correo electrónico.',
            'email.email' => 'El correo electrónico no es válido.',
            'email.unique' => 'Ya existe una cuenta con ese correo.',
            'password.required' => 'Escribe una contraseña.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
        ]);

        // Solo pasamos los campos validados. Aunque alguien envíe "role": "admin",
        // role no está en $fillable y la columna toma su valor por defecto: 'user'.
        // La contraseña se cifra sola gracias al cast 'hashed' del modelo.
        $user = User::create($data);

        // Al registrarse, queda conectado directamente
        Auth::guard('web')->login($user);
        $request->session()->regenerate();   // nuevo id de sesión: evita la fijación de sesión

        // fresh() vuelve a leer el usuario de la BBDD para que incluya role
        return response()->json($user->fresh(), 201);
    }

    // POST /api/login
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'Escribe tu correo electrónico.',
            'email.email' => 'El correo electrónico no es válido.',
            'password.required' => 'Escribe tu contraseña.',
        ]);

        // attempt() busca el usuario por email y compara la contraseña con el hash
        if (! Auth::guard('web')->attempt($credentials, $request->boolean('remember'))) {
            // Mensaje genérico: no revelamos si el correo existe o no
            throw ValidationException::withMessages([
                'email' => 'El correo o la contraseña no son correctos.',
            ]);
        }

        $request->session()->regenerate();

        return response()->json(Auth::guard('web')->user());
    }

    // POST /api/logout
    public function logout(Request $request): Response
    {
        // guard('web') explícito: dentro de auth:sanctum el guard activo es 'sanctum',
        // que no tiene método logout()
        Auth::guard('web')->logout();
        $request->session()->invalidate();       // borra los datos de la sesión
        $request->session()->regenerateToken();  // nuevo token CSRF

        return response()->noContent();   // 204: todo bien, sin contenido
    }
}

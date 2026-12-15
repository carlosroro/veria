<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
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

    // POST /api/forgot-password
    // Envía un correo con un enlace para elegir una contraseña nueva
    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
        ], [
            'email.required' => 'Escribe tu correo electrónico.',
            'email.email' => 'El correo electrónico no es válido.',
        ]);

        // Laravel crea el código, lo guarda cifrado en password_reset_tokens y envía el correo.
        // Si el correo no existe no se envía nada, pero la respuesta es la misma:
        // así no se puede averiguar qué correos tienen cuenta en la tienda
        Password::sendResetLink($data);

        return response()->json([
            'message' => 'Si el correo está registrado, te hemos enviado un enlace para cambiar la contraseña. Revisa tu bandeja de entrada.',
        ]);
    }

    // POST /api/reset-password
    // Cambia la contraseña con el código que llegó en el correo
    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'token.required' => 'El enlace no es válido. Pide uno nuevo.',
            'email.required' => 'El enlace no es válido. Pide uno nuevo.',
            'email.email' => 'El enlace no es válido. Pide uno nuevo.',
            'password.required' => 'Escribe una contraseña.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
        ]);

        // Comprueba que el código es de ese correo y no ha caducado (60 minutos).
        // Si es válido, ejecuta la función y borra el código: solo sirve una vez
        $status = Password::reset($data, function (User $user, string $password) {
            $user->forceFill(['password' => $password])   // se cifra sola por el cast 'hashed'
                ->setRememberToken(Str::random(60));       // invalida el "Recordarme" de otros dispositivos
            $user->save();

            event(new PasswordReset($user));
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'token' => 'El enlace no es válido o ha caducado. Pide uno nuevo.',
            ]);
        }

        return response()->json([
            'message' => 'Tu contraseña se ha cambiado. Ya puedes iniciar sesión.',
        ]);
    }
}

<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Registro, login y logout usan la sesión, y Sanctum solo la activa en las
        // peticiones que vienen del frontend (dominio "stateful").
        // Simulamos que todas las peticiones de estos tests llegan desde Vite
        config(['sanctum.stateful' => ['localhost:5173']]);
        $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Referer' => 'http://localhost:5173/',
        ]);
    }

    // Datos de un registro válido; $changes sobrescribe los que se quieran probar
    private function registerData(array $changes = []): array
    {
        return array_merge([
            'name' => 'Lucía García',
            'email' => 'lucia.nueva@veria.test',
            'password' => 'secreta123',
            'password_confirmation' => 'secreta123',
        ], $changes);
    }

    public function test_user_can_register_and_is_logged_in(): void
    {
        $this->postJson('/api/register', $this->registerData())
            ->assertCreated()
            ->assertJsonPath('email', 'lucia.nueva@veria.test')
            ->assertJsonPath('role', 'user')
            ->assertJsonMissingPath('password');

        $user = User::where('email', 'lucia.nueva@veria.test')->first();

        // La contraseña se guarda cifrada, nunca tal cual
        $this->assertNotSame('secreta123', $user->password);
        $this->assertTrue(Hash::check('secreta123', $user->password));

        // Al registrarse queda conectado
        $this->assertAuthenticatedAs($user, 'web');
    }

    public function test_registration_cannot_create_an_admin(): void
    {
        // Alguien intenta darse permisos de administrador desde el formulario
        $this->postJson('/api/register', $this->registerData(['role' => 'admin']))
            ->assertCreated()
            ->assertJsonPath('role', 'user');

        $this->assertSame('user', User::first()->role);
    }

    public function test_registration_validates_the_data(): void
    {
        User::factory()->create(['email' => 'lucia.nueva@veria.test']);

        // Correo ya registrado y contraseña de menos de 8 caracteres
        $this->postJson('/api/register', $this->registerData([
            'password' => 'corta',
            'password_confirmation' => 'corta',
        ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);

        // Las dos contraseñas no coinciden
        $this->postJson('/api/register', $this->registerData([
            'email' => 'otra@veria.test',
            'password_confirmation' => 'distinta123',
        ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password' => 'Las contraseñas no coinciden.']);

        // No se ha creado ninguna cuenta nueva
        $this->assertDatabaseCount('users', 1);
    }

    public function test_user_can_log_in(): void
    {
        $user = User::factory()->create();   // la factory usa la contraseña "password"

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])
            ->assertOk()
            ->assertJsonPath('id', $user->id);

        $this->assertAuthenticatedAs($user, 'web');
    }

    public function test_wrong_password_and_unknown_email_get_the_same_message(): void
    {
        $user = User::factory()->create();
        $message = 'El correo o la contraseña no son correctos.';

        // Contraseña incorrecta
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'incorrecta'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email' => $message]);

        // Correo que no existe: el mismo mensaje, para no revelar qué correos están registrados
        $this->postJson('/api/login', ['email' => 'nadie@veria.test', 'password' => 'incorrecta'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email' => $message]);

        $this->assertGuest('web');
    }

    public function test_login_is_limited_to_six_attempts_per_minute(): void
    {
        $user = User::factory()->create();
        $wrong = ['email' => $user->email, 'password' => 'incorrecta'];

        for ($i = 1; $i <= 6; $i++) {
            $this->postJson('/api/login', $wrong)->assertStatus(422);
        }

        // El séptimo intento en el mismo minuto se bloquea (frena la fuerza bruta)
        $this->postJson('/api/login', $wrong)->assertStatus(429);
    }

    public function test_user_can_log_out(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');

        $this->postJson('/api/logout')->assertNoContent();

        $this->assertGuest('web');
    }

    public function test_current_user_endpoint(): void
    {
        // Sin sesión
        $this->getJson('/api/user')->assertUnauthorized();

        // Con sesión: devuelve el usuario, pero nunca su contraseña
        $user = User::factory()->create();
        $this->actingAs($user, 'web');

        $this->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('email', $user->email)
            ->assertJsonMissingPath('password');
    }
}

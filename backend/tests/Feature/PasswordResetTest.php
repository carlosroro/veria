<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Como en AuthTest: el inicio de sesión usa la sesión, y Sanctum solo la activa
        // en las peticiones que llegan desde el frontend
        config(['sanctum.stateful' => ['localhost:5173']]);
        $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Referer' => 'http://localhost:5173/',
        ]);
    }

    // Pide el enlace y devuelve el código que llevaría el correo
    private function requestToken(User $user): string
    {
        Notification::fake();
        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use (&$token) {
            $token = $notification->token;
            return true;
        });

        return $token;
    }

    public function test_a_user_receives_the_reset_link_by_email(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();

        // El enlace del correo lleva a la página de la tienda, no a la API
        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            $html = (string) $notification->toMail($user)->render();

            return str_contains($html, config('veria.frontend_url').'/restablecer-contrasena?token=')
                && str_contains($html, 'Cambiar mi contraseña');
        });
    }

    public function test_an_unknown_email_gets_the_same_answer_and_no_email_is_sent(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $known = $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk()->json('message');
        $unknown = $this->postJson('/api/forgot-password', ['email' => 'nadie@veria.test'])->assertOk()->json('message');

        // Mismo mensaje: no se puede saber qué correos tienen cuenta
        $this->assertSame($known, $unknown);
        Notification::assertSentTimes(ResetPassword::class, 1);
    }

    public function test_the_password_is_changed_with_a_valid_link(): void
    {
        $user = User::factory()->create(['password' => 'antigua123']);
        $token = $this->requestToken($user);

        $this->postJson('/api/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'nueva12345',
            'password_confirmation' => 'nueva12345',
        ])->assertOk();

        $this->assertTrue(Hash::check('nueva12345', $user->fresh()->password));

        // Se puede iniciar sesión con la nueva y no con la antigua
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'antigua123'])->assertStatus(422);
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'nueva12345'])->assertOk();
    }

    public function test_a_link_can_only_be_used_once(): void
    {
        $user = User::factory()->create();
        $token = $this->requestToken($user);
        $data = [
            'token' => $token,
            'email' => $user->email,
            'password' => 'nueva12345',
            'password_confirmation' => 'nueva12345',
        ];

        $this->postJson('/api/reset-password', $data)->assertOk();
        $this->postJson('/api/reset-password', $data)->assertStatus(422)->assertJsonValidationErrors('token');
    }

    public function test_an_invalid_token_is_rejected(): void
    {
        $user = User::factory()->create(['password' => 'antigua123']);

        $this->postJson('/api/reset-password', [
            'token' => 'codigo-inventado',
            'email' => $user->email,
            'password' => 'nueva12345',
            'password_confirmation' => 'nueva12345',
        ])->assertStatus(422)->assertJsonValidationErrors('token');

        $this->assertTrue(Hash::check('antigua123', $user->fresh()->password));
    }

    public function test_the_new_password_is_validated(): void
    {
        $user = User::factory()->create();
        $token = $this->requestToken($user);

        $this->postJson('/api/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'corta',
            'password_confirmation' => 'otra',
        ])->assertStatus(422)->assertJsonValidationErrors('password');
    }
}

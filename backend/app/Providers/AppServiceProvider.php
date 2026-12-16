<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Correo de "recuperar contraseña": en español, con el diseño de Véria y con un
        // enlace a la página de la tienda (frontend), no a la API
        ResetPassword::toMailUsing(function ($user, string $token) {
            $url = config('veria.frontend_url').'/restablecer-contrasena?'.http_build_query([
                'token' => $token,
                'email' => $user->getEmailForPasswordReset(),
            ]);

            return (new MailMessage)
                ->subject('Cambia tu contraseña de Véria')
                ->view('emails.password-reset', [
                    'user' => $user,
                    'url' => $url,
                    'minutes' => config('auth.passwords.users.expire'),
                ]);
        });
    }
}

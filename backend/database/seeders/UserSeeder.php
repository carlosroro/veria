<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    // Usuarios de prueba. Contraseña de todos: "password" (el modelo la cifra solo)
    public function run(): void
    {
        // 'role' no es rellenable con create() (está protegido a propósito),
        // así que al administrador se le asigna después y se guarda
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'admin@veria.test',
            'password' => 'password',
        ]);
        $admin->role = 'admin';
        $admin->email_verified_at = now();
        $admin->save();

        // Usuarios normales: role = 'user' por defecto
        User::factory()->create([
            'name' => 'Lucía Martín',
            'email' => 'lucia@veria.test',
        ]);

        User::factory()->create([
            'name' => 'Pablo Ruiz',
            'email' => 'pablo@veria.test',
        ]);
    }
}

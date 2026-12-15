@extends('emails.layout')

@section('title', 'Cambia tu contraseña')

@section('content')
    <h1 style="margin:0 0 8px; font-size:24px; color:#1C5A42;">Hola, {{ $user->name }}</h1>
    <p style="margin:0 0 16px;">Hemos recibido una petición para cambiar la contraseña de tu cuenta de Véria. Pulsa el botón para elegir una nueva:</p>

    <p style="margin:24px 0; text-align:center;">
        <a href="{{ $url }}"
           style="display:inline-block; padding:14px 28px; border-radius:24px; background-color:#287A5A; color:#FFFFFF; font-weight:bold; text-decoration:none;">
            Cambiar mi contraseña
        </a>
    </p>

    <p style="margin:0 0 16px;">El enlace caduca dentro de {{ $minutes }} minutos y solo se puede usar una vez.</p>
    <p style="margin:0 0 16px; color:#5A5A5A;">Si no has pedido cambiar la contraseña, ignora este correo: tu contraseña actual sigue funcionando.</p>

    <p style="margin:24px 0 0; font-size:12px; color:#5A5A5A; word-break:break-all;">
        Si el botón no funciona, copia esta dirección en el navegador:<br>
        {{ $url }}
    </p>
@endsection

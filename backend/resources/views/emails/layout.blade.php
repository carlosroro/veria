{{-- Plantilla común de los correos de Véria. Los estilos van en línea porque
     muchos programas de correo (Gmail, Outlook) ignoran las hojas de estilo --}}
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title')</title>
</head>
<body style="margin:0; padding:0; background-color:#FAF9F5; font-family:Arial, Helvetica, sans-serif; color:#252525;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF9F5; padding:32px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background-color:#FFFFFF; border-radius:16px; overflow:hidden;">
                    <tr>
                        <td style="background-color:#287A5A; padding:24px 32px;">
                            <span style="font-size:28px; font-weight:bold; color:#FFFFFF;">Véria</span>
                            <span style="display:block; font-size:13px; color:#DCEFE5;">Tu compra, más fácil.</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px; font-size:15px; line-height:1.6;">
                            @yield('content')
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color:#F2F8F4; padding:20px 32px; font-size:12px; line-height:1.6; color:#5A5A5A;">
                            Véria Supermercados · {{ config('veria.store_address') }}<br>
                            Has recibido este correo porque tienes una cuenta en Véria.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>

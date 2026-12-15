@extends('emails.layout')

@section('title', 'Pedido confirmado')

@section('content')
    @php
        // 12.5 → "12,50 €"
        $euros = fn ($amount) => number_format((float) $amount, 2, ',', '.').' €';
    @endphp

    <h1 style="margin:0 0 8px; font-size:24px; color:#1C5A42;">¡Gracias por tu pedido, {{ $order->user->name }}!</h1>
    <p style="margin:0 0 24px;">Hemos recibido el pago y ya estamos preparando tu compra.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px; font-size:14px;">
        <tr>
            <td style="padding:4px 0; color:#5A5A5A;">Número de pedido</td>
            <td style="padding:4px 0; text-align:right; font-weight:bold;">#{{ $order->id }}</td>
        </tr>
        <tr>
            <td style="padding:4px 0; color:#5A5A5A;">Fecha</td>
            <td style="padding:4px 0; text-align:right;">{{ $order->created_at->timezone('Europe/Madrid')->format('d/m/Y H:i') }}</td>
        </tr>
        <tr>
            <td style="padding:4px 0; color:#5A5A5A;">Entrega</td>
            <td style="padding:4px 0; text-align:right;">
                @if ($order->delivery_method === 'home')
                    Envío a domicilio<br>
                    {{ $order->shipping_address }}, {{ $order->shipping_postal_code }} {{ $order->shipping_city }}
                @else
                    Recogida en tienda<br>
                    {{ config('veria.store_address') }}
                @endif
            </td>
        </tr>
    </table>

    {{-- Productos del pedido --}}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px; border-collapse:collapse;">
        <tr>
            <th align="left" style="padding:8px 0; border-bottom:2px solid #E4EEE8;">Producto</th>
            <th align="center" style="padding:8px 0; border-bottom:2px solid #E4EEE8;">Cant.</th>
            <th align="right" style="padding:8px 0; border-bottom:2px solid #E4EEE8;">Importe</th>
        </tr>
        @foreach ($order->items as $item)
            <tr>
                <td style="padding:10px 0; border-bottom:1px solid #E4EEE8;">
                    {{ $item->product->name }}<br>
                    <span style="color:#5A5A5A; font-size:13px;">{{ $euros($item->unit_price) }} / ud.</span>
                </td>
                <td align="center" style="padding:10px 0; border-bottom:1px solid #E4EEE8;">{{ $item->quantity }}</td>
                <td align="right" style="padding:10px 0; border-bottom:1px solid #E4EEE8;">{{ $euros($item->unit_price * $item->quantity) }}</td>
            </tr>
        @endforeach
        <tr>
            <td colspan="2" style="padding:10px 0 4px; color:#5A5A5A;">Subtotal</td>
            <td align="right" style="padding:10px 0 4px;">{{ $euros($order->total - $order->shipping_cost) }}</td>
        </tr>
        <tr>
            <td colspan="2" style="padding:4px 0; color:#5A5A5A;">Gastos de envío</td>
            <td align="right" style="padding:4px 0;">{{ (float) $order->shipping_cost > 0 ? $euros($order->shipping_cost) : 'Gratis' }}</td>
        </tr>
        <tr>
            <td colspan="2" style="padding:8px 0; font-size:17px; font-weight:bold;">Total</td>
            <td align="right" style="padding:8px 0; font-size:17px; font-weight:bold; color:#1C5A42;">{{ $euros($order->total) }}</td>
        </tr>
    </table>

    <p style="margin:32px 0 0; text-align:center;">
        <a href="{{ config('veria.frontend_url') }}/mis-pedidos"
           style="display:inline-block; padding:14px 28px; border-radius:24px; background-color:#287A5A; color:#FFFFFF; font-weight:bold; text-decoration:none;">
            Ver mis pedidos
        </a>
    </p>
@endsection

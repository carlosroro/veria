<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

// Correo que recibe el cliente cuando paga un pedido, con su resumen
class OrderPaidMail extends Mailable
{
    // La propiedad pública $order llega sola a la plantilla
    public function __construct(public Order $order)
    {
        $this->order->loadMissing('user', 'items.product');
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Pedido #{$this->order->id} confirmado",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.order-paid',
        );
    }
}

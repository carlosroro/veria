<?php

// Ajustes propios de la tienda Véria
return [
    // Gastos de envío a domicilio (la recogida en tienda es gratis)
    'shipping_cost' => 3.50,

    // Dirección de la tienda (frontend). Se usa en los enlaces de los correos
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    // Dirección de la tienda física (recogida en tienda). La misma que la página de Contacto
    'store_address' => 'C/Arcos de la Frontera, 1 · 14014 Córdoba',
];

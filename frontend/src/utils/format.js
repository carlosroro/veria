// Formato de precio en euros al estilo español: 2.1 -> "2,10 €"
const priceFormatter = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
})

export function formatPrice(value) {
    // La API devuelve el precio como texto ("2.10"): lo pasamos a número
    return priceFormatter.format(Number(value))
}

// Fecha al estilo español: "2026-11-25T10:30:00.000000Z" -> "25/11/2026"
const dateFormatter = new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
})

export function formatDate(value) {
    return dateFormatter.format(new Date(value))
}
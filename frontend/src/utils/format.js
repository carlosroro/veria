// Formato de precio en euros al estilo español: 2.1 -> "2,10 €"
const priceFormatter = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
})

export function formatPrice(value) {
    // La API devuelve el precio como texto ("2.10"): lo pasamos a número
    return priceFormatter.format(Number(value))
}
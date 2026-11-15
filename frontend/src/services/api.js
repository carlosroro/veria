// Petición GET a la API de Laravel. Ejemplo: apiGet('/products?limit=8')
export async function apiGet(path) {
  const response = await fetch(`/api${path}`, {
    headers: { Accept: 'application/json' },  // pedimos siempre JSON
  })

  // fetch no da error con un 404 o un 500: hay que comprobarlo a mano
  if (!response.ok) {
    throw new Error(`Error ${response.status} al pedir ${path}`)
  }

  return response.json()
}
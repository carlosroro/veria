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

// Lee una cookie por su nombre. XSRF-TOKEN la crea Laravel y sí se puede leer desde JS
function getCookie(name) {
  const cookie = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
  return cookie ? decodeURIComponent(cookie.split('=')[1]) : null
}

// Peticiones que cambian datos (POST, PUT, DELETE).
// Devuelve el JSON (o null si la respuesta viene vacía).
// Si Laravel responde con error, lanza un Error con status y data (p. ej. los errores de validación).
export async function apiSend(method, path, body, retry = true) {
  // Protección CSRF: la primera vez pedimos la cookie XSRF-TOKEN
  if (!getCookie('XSRF-TOKEN')) {
    await fetch('/sanctum/csrf-cookie')
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-XSRF-TOKEN': getCookie('XSRF-TOKEN') ?? '',
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  // 419: el token CSRF ha caducado. Pedimos uno nuevo y repetimos una sola vez
  if (res.status === 419 && retry) {
    await fetch('/sanctum/csrf-cookie')
    return apiSend(method, path, body, false)
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null)

  if (!res.ok) {
    const error = new Error(data?.message ?? `Error ${res.status}`)
    error.status = res.status
    error.data = data
    throw error
  }

  return data
}

// Envía un formulario con archivos (FormData), p. ej. un producto con su imagen.
// No se pone Content-Type: el navegador añade multipart/form-data con su separador.
// Responde y lanza errores igual que apiSend.
export async function apiSendForm(path, formData, retry = true) {
  if (!getCookie('XSRF-TOKEN')) {
    await fetch('/sanctum/csrf-cookie')
  }

  const res = await fetch(`/api${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'X-XSRF-TOKEN': getCookie('XSRF-TOKEN') ?? '',
    },
    body: formData,
  })

  if (res.status === 419 && retry) {
    await fetch('/sanctum/csrf-cookie')
    return apiSendForm(path, formData, false)
  }

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    const error = new Error(data?.message ?? `Error ${res.status}`)
    error.status = res.status
    error.data = data
    throw error
  }

  return data
}

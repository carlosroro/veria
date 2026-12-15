import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { apiGet, apiSend } from '../services/api'

const CartContext = createContext(null)

const STORAGE_KEY = 'veria_cart'

// Lee la cesta guardada. Si no hay nada o el JSON está roto
// (alguien lo editó a mano), empieza con la cesta vacía
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

// La API espera { product_id, quantity }; en la cesta el id del producto está en "id"
function toApiItems(items) {
  return items.map((item) => ({ product_id: item.id, quantity: item.quantity }))
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth()

  // Cesta del invitado: vive en localStorage.
  // Se pasa la función, no loadCart(): así React solo la ejecuta en el primer render
  const [guestItems, setGuestItems] = useState(loadCart)

  // Cesta del usuario: la que devuelve el servidor, junto al id de su dueño
  // para no enseñar nunca la cesta de otro usuario mientras se carga la nueva
  const [serverCart, setServerCart] = useState({ userId: null, items: [] })

  // Usuario cuya cesta ya se ha sincronizado (evita repetir la fusión)
  const syncedUserId = useRef(null)

  const lastRequest = useRef(0)

  // Cada vez que cambia la cesta del invitado, se guarda en el navegador
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(guestItems))
  }, [guestItems])

  // Al iniciar sesión (o al recargar con la sesión abierta):
  // si hay cesta de invitado se une a la del servidor; si no, se carga la del servidor
  useEffect(() => {
    if (authLoading) return

    if (!user) {
      syncedUserId.current = null   // al volver a iniciar sesión se sincroniza de nuevo
      return
    }

    // StrictMode ejecuta los efectos dos veces en desarrollo:
    // sin esta comprobación se fusionaría dos veces y se duplicarían las cantidades
    if (syncedUserId.current === user.id) return
    syncedUserId.current = user.id

    const userId = user.id
    const guest = loadCart()

    const request = guest.length > 0
      ? apiSend('POST', '/cart/merge', { items: toApiItems(guest) })
      : apiGet('/cart')

    request
      .then((cart) => {
        setServerCart({ userId, items: cart })
        // Ya está en el servidor: la cesta del navegador se vacía
        if (guest.length > 0) setGuestItems([])
      })
      .catch(() => {
        // Si falla, la cesta del invitado se conserva en el navegador
        // y se intentará unir la próxima vez que se inicie sesión
        setServerCart({ userId, items: [] })
      })
  }, [user, authLoading])

  // ¿La cesta del servidor que tenemos es la de este usuario?
  const serverReady = !!user && serverCart.userId === user.id

  // La cesta que ven las páginas: la del servidor con sesión, la del navegador sin ella
  const items = user ? (serverReady ? serverCart.items : []) : guestItems

  // Mientras se comprueba la sesión o se carga la cesta del servidor
  const loading = authLoading || (!!user && !serverReady)

  // Cambia la cesta que corresponda (actualización optimista: la pantalla cambia ya)
  function setItems(next) {
    if (user) setServerCart({ userId: user.id, items: next })
    else setGuestItems(next)
  }

  function sendToServer(method, path, body) {
    const userId = user.id
    lastRequest.current += 1
    const requestId = lastRequest.current
    const isLatest = () => requestId === lastRequest.current

    apiSend(method, path, body)
      .then((cart) => {
        if (isLatest()) setServerCart({ userId, items: cart })
      })
      .catch(() => {
        if (!isLatest()) return
        apiGet('/cart')
          .then((cart) => {
            if (isLatest()) setServerCart({ userId, items: cart })
          })
          .catch(() => {})
      })
  }

  // Devuelve cuántas unidades se han podido añadir (0 si no queda stock)
  // para que el botón pueda avisar al usuario
  function addItem(product, quantity = 1) {
    const current = items.find((item) => item.id === product.id)
    const inCart = current ? current.quantity : 0
    const allowed = Math.min(quantity, product.stock - inCart)

    if (allowed <= 0) return 0

    const next = current
      ? items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + allowed, stock: product.stock }
            : item
        )
      : [...items, {
          id: product.id,
          slug: product.slug,
          name: product.name,
          format: product.format,
          price: Number(product.price),
          image_url: product.image_url,
          stock: product.stock,
          quantity: allowed,
        }]

    setItems(next)
    if (user) sendToServer('POST', '/cart/items', { product_id: product.id, quantity: allowed })

    return allowed
  }

  // Bajar a 0 equivale a quitar el producto; nunca se pasa del stock
  function updateQuantity(id, quantity) {
    if (quantity <= 0) {
      removeItem(id)
      return
    }

    const current = items.find((item) => item.id === id)
    if (!current) return

    const newQuantity = Math.min(quantity, current.stock)

    setItems(items.map((item) =>
      item.id === id ? { ...item, quantity: newQuantity } : item
    ))
    if (user) sendToServer('PATCH', `/cart/items/${id}`, { quantity: newQuantity })
  }

  function removeItem(id) {
    setItems(items.filter((item) => item.id !== id))
    if (user) sendToServer('DELETE', `/cart/items/${id}`)
  }

  // Solo vacía lo que se ve. Con sesión, la tabla cart_items la vacía
  // el servidor al confirmarse el pago
  function clearCart() {
    setItems([])
  }

  // Vuelve a pedir la cesta al servidor (por ejemplo, después de pagar,
  // cuando es el servidor el que ha quitado los productos comprados)
  function reloadCart() {
    if (!user) return Promise.resolve()

    const userId = user.id
    return apiGet('/cart')
      .then((cart) => setServerCart({ userId, items: cart }))
      .catch(() => {})
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const value = { items, count, subtotal, loading, addItem, updateQuantity, removeItem, clearCart, reloadCart }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// Hook para usarlo en cualquier componente: const { items, addItem } = useCart()
// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext)
}

import { createContext, useContext, useEffect, useState } from 'react'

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

export function CartProvider({ children }) {
  // Se pasa la función, no loadCart(): así React solo la ejecuta
  // en el primer render y no lee localStorage en cada render
  const [items, setItems] = useState(loadCart)

  // Cada vez que cambia la cesta, se guarda en el navegador
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // Devuelve cuántas unidades se han podido añadir (0 si no queda stock)
  // para que el botón pueda avisar al usuario
  function addItem(product, quantity = 1) {
    const current = items.find((item) => item.id === product.id)
    const inCart = current ? current.quantity : 0
    const allowed = Math.min(quantity, product.stock - inCart)

    if (allowed <= 0) return 0

    if (current) {
      setItems(items.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + allowed, stock: product.stock }
          : item
      ))
    } else {
      setItems([...items, {
        id: product.id,
        slug: product.slug,
        name: product.name,
        format: product.format,
        price: Number(product.price),
        image_url: product.image_url,
        stock: product.stock,
        quantity: allowed,
      }])
    }

    return allowed
  }

  // Bajar a 0 equivale a quitar el producto; nunca se pasa del stock
  function updateQuantity(id, quantity) {
    if (quantity <= 0) {
      removeItem(id)
      return
    }

    setItems(items.map((item) =>
      item.id === id ? { ...item, quantity: Math.min(quantity, item.stock) } : item
    ))
  }

  function removeItem(id) {
    setItems(items.filter((item) => item.id !== id))
  }

  function clearCart() {
    setItems([])
  }

  // Datos derivados: se calculan a partir de items, no se guardan aparte
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const value = { items, count, subtotal, addItem, updateQuantity, removeItem, clearCart }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  return useContext(CartContext)
}

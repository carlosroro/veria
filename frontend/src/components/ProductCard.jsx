import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import './ProductCard.css'

// Tarjeta de producto: se usa en la portada y en el catálogo
function ProductCard({ product, isNew = false }) {
  const { items, addItem } = useCart()
  // Durante un momento el botón muestra "Añadido" para confirmar la acción
  const [added, setAdded] = useState(false)

  const url = `/productos/${product.slug}`
  const outOfStock = product.stock === 0

  // Unidades de este producto que ya hay en la cesta
  const inCart = items.find((item) => item.id === product.id)?.quantity ?? 0
  // Hay stock, pero ya está todo en la cesta
  const atMax = !outOfStock && inCart >= product.stock

  function handleAdd() {
    if (addItem(product) > 0) {
      setAdded(true)
      setTimeout(() => setAdded(false), 1500)
    }
  }

  return (
    <article className="product-card">
      <Link to={url} className="product-card__image" aria-label={`Ver detalle de ${product.name}`}>
        {product.image_url ? (
          <img src={product.image_url} alt="" />
        ) : (
          // Mientras no haya imagen, un icono genérico
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="2" />
            <path d="M21 16l-5-5-9 9" />
          </svg>
        )}
        {/* Agotado tiene prioridad sobre "Nuevo" */}
        {outOfStock ? (
          <span className="product-card__badge product-card__badge--out">Sin stock</span>
        ) : (
          isNew && <span className="product-card__badge">Nuevo</span>
        )}
      </Link>

      <div className="product-card__body">
        <span className="product-card__category">{product.category.name}</span>
        <Link to={url} className="product-card__name">{product.name}</Link>
        {product.format && <span className="product-card__format">{product.format}</span>}

        <div className="product-card__footer">
          <span className="product-card__price">{formatPrice(product.price)}</span>

          {/* Sin stock se ve, pero no se puede añadir,
              y no se puede añadir más cantidad de la que hay */}
          {outOfStock ? (
            <button type="button" className="product-card__add" disabled>Agotado</button>
          ) : atMax ? (
            <button type="button" className="product-card__add" disabled aria-label={`No quedan más unidades de ${product.name}`}>
              Máximo
            </button>
          ) : (
            <button type="button" className="product-card__add" onClick={handleAdd} aria-label={`Añadir ${product.name} a la cesta`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {added ? 'Añadido' : 'Añadir'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProductCard

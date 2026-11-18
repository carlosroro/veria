import { Link } from 'react-router'
import { formatPrice } from '../utils/format'
import './ProductCard.css'

// Tarjeta de producto: se usa en la portada y en el catálogo
function ProductCard({ product, isNew = false }) {
  const url = `/productos/${product.slug}`
  const outOfStock = product.stock === 0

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

          {/* Regla del plan: sin stock se ve, pero no se puede añadir */}
          {outOfStock ? (
            <button type="button" className="product-card__add" disabled>Agotado</button>
          ) : (
            <button type="button" className="product-card__add" aria-label={`Añadir ${product.name} a la cesta`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Añadir
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProductCard

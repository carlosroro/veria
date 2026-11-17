import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiGet } from '../services/api'
import NotFoundPage from './NotFoundPage'
import './ProductDetailPage.css'

// Precio en formato español: 8.95 → "8,95 €"
const formatPrice = (price) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(price)

// La página lee el :slug de la dirección y monta el detalle con key={slug}:
// al pasar de un producto a otro, React lo crea de nuevo con el estado limpio
function ProductDetailPage() {
  const { slug } = useParams()
  return <ProductDetail key={slug} slug={slug} />
}

function ProductDetail({ slug }) {
  const [product, setProduct] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [quantity, setQuantity] = useState(1)

  // Pide el producto al mostrarse la página
  useEffect(() => {
    apiGet(`/products/${slug}`)
      .then(setProduct)
      .catch(() => setNotFound(true)) // no existe o está desactivado (404)
  }, [slug])

  if (notFound) return <NotFoundPage />
  if (!product) return <p className="product-detail__loading">Cargando producto…</p>

  const inStock = product.stock > 0

  // La cantidad va de 1 al stock disponible
  const decrease = () => setQuantity((q) => Math.max(1, q - 1))
  const increase = () => setQuantity((q) => Math.min(product.stock, q + 1))

  // TODO: conectar con la cesta cuando esté hecha (fase 3)
  const addToCart = () => {}

  return (
    <div className="product-detail">
      {/* Ruta de navegación */}
      <div className="product-detail__breadcrumb-bar">
        <nav className="product-detail__breadcrumb" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">›</span>
          <Link to="/productos">Productos</Link>
          <span aria-hidden="true">›</span>
          <Link to={`/productos?categorias=${product.category.slug}`}>{product.category.name}</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{product.name}</span>
        </nav>
      </div>

      <div className="product-detail__inner">
        <div className="product-detail__main">
          {/* Imagen del producto (o hueco si todavía no tiene) */}
          {product.image ? (
            <img className="product-detail__image" src={product.image} alt={product.name} />
          ) : (
            <div className="product-detail__image product-detail__image--empty" role="img" aria-label="Producto sin imagen">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="9" cy="10" r="2" />
                <path d="M21 16l-5-5-9 9" />
              </svg>
              <span>[Imagen del producto]</span>
            </div>
          )}

          <div className="product-detail__info">
            <span className="product-detail__category">{product.category.name}</span>
            <h1 className="product-detail__name">{product.name}</h1>
            {product.format && <p className="product-detail__format">{product.format}</p>}
            <p className="product-detail__price">{formatPrice(product.price)}</p>

            <p className={`product-detail__stock ${inStock ? '' : 'product-detail__stock--out'}`}>
              {inStock ? 'Disponible' : 'Agotado'}
            </p>

            {/* Cantidad y botón de añadir (desactivados si no hay stock) */}
            <div className="product-detail__buy">
              <div className="product-detail__quantity">
                <button type="button" onClick={decrease} disabled={!inStock || quantity <= 1} aria-label="Quitar uno">−</button>
                <span aria-live="polite">{inStock ? quantity : 0}</span>
                <button type="button" onClick={increase} disabled={!inStock || quantity >= product.stock} aria-label="Añadir uno">+</button>
              </div>

              <button type="button" className="btn btn--primary" onClick={addToCart} disabled={!inStock}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 4h2l2.4 11h11.2L21 7H6.2" />
                  <circle cx="9" cy="19.5" r="1.4" />
                  <circle cx="17" cy="19.5" r="1.4" />
                </svg>
                Añadir a la cesta
              </button>
            </div>

            {/* Formas de entrega */}
            <ul className="product-detail__delivery">
              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h11v10H3z" />
                  <path d="M14 10h4l3 3v3h-7" />
                  <circle cx="7" cy="18" r="1.6" />
                  <circle cx="17" cy="18" r="1.6" />
                </svg>
                Envío a domicilio
              </li>
              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 10l1.5-5h13L20 10" />
                  <path d="M4 10h16v10H4z" />
                  <path d="M10 20v-5h4v5" />
                </svg>
                Recogida en tienda sin gastos de envío
              </li>
            </ul>
          </div>
        </div>

        {/* Descripción */}
        {product.description && (
          <section className="product-detail__description">
            <h2>Descripción</h2>
            <p>{product.description}</p>
          </section>
        )}
      </div>
    </div>
  )
}

export default ProductDetailPage

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiGet } from '../services/api'
import { useCart } from '../context/CartContext'
import NotFoundPage from './NotFoundPage'
import './ProductDetailPage.css'
import { formatPrice } from '../utils/format'

// La página lee el :slug de la dirección y monta el detalle con key={slug}:
// al pasar de un producto a otro, React lo crea de nuevo con el estado limpio
function ProductDetailPage() {
  const { slug } = useParams()
  return <ProductDetail key={slug} slug={slug} />
}

function ProductDetail({ slug }) {
  const { items, addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(0)   // unidades recién añadidas (0 = no mostrar aviso)

  // Pide el producto al mostrarse la página
  useEffect(() => {
    apiGet(`/products/${slug}`)
      .then(setProduct)
      .catch(() => setNotFound(true)) // no existe o está desactivado (404)
  }, [slug])

  if (notFound) return <NotFoundPage />
  if (!product) return <p className="product-detail__loading">Cargando producto…</p>

  const inStock = product.stock > 0

  // Unidades que ya están en la cesta y las que aún se pueden añadir
  const inCart = items.find((item) => item.id === product.id)?.quantity ?? 0
  const available = Math.max(0, product.stock - inCart)
  const canAdd = available > 0

  // La cantidad elegida va de 1 a lo que aún se puede añadir
  const selected = canAdd ? Math.min(quantity, available) : 0
  // Con función (q => …): cada pulsación parte del valor más reciente, aunque se pulse muy rápido
  const decrease = () => setQuantity((q) => Math.max(1, Math.min(q, available) - 1))
  const increase = () => setQuantity((q) => Math.min(available, Math.min(q, available) + 1))

  function addToCart() {
    const count = addItem(product, selected)   // devuelve las unidades añadidas
    if (count > 0) {
      setAdded(count)
      setQuantity(1)
      setTimeout(() => setAdded(0), 4000)      // el aviso desaparece solo
    }
  }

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
          {product.image_url ? (
            <img className="product-detail__image" src={product.image_url} alt={product.name} />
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

            {/* Cantidad y botón de añadir (desactivados si no hay stock o ya está todo en la cesta) */}
            <div className="product-detail__buy">
              <div className="product-detail__quantity">
                <button type="button" onClick={decrease} disabled={!canAdd || selected <= 1} aria-label="Quitar uno">−</button>
                <span aria-live="polite">{selected}</span>
                <button type="button" onClick={increase} disabled={!canAdd || selected >= available} aria-label="Añadir uno">+</button>
              </div>

              <button type="button" className="btn btn--primary" onClick={addToCart} disabled={!canAdd}>
                {added > 0 ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 4h2l2.4 11h11.2L21 7H6.2" />
                    <circle cx="9" cy="19.5" r="1.4" />
                    <circle cx="17" cy="19.5" r="1.4" />
                  </svg>
                )}
                {added > 0 ? 'Añadido' : 'Añadir a la cesta'}
              </button>
            </div>

            {/* Aviso tras añadir, o información de lo que ya hay en la cesta */}
            <div className="product-detail__cart-info" role="status">
              {added > 0 ? (
                <p className="product-detail__added">
                  Has añadido {added} {added === 1 ? 'unidad' : 'unidades'} a la cesta.{' '}
                  <Link to="/cesta">Ver cesta</Link>
                </p>
              ) : inStock && inCart > 0 && (
                <p className="product-detail__in-cart">
                  {canAdd
                    ? `Ya tienes ${inCart} en la cesta.`
                    : `Ya tienes en la cesta todas las unidades disponibles (${inCart}).`}{' '}
                  <Link to="/cesta">Ver cesta</Link>
                </p>
              )}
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

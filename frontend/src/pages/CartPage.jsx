import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import PageHeader from '../components/PageHeader'
import CartItem from '../components/cart/CartItem'
import { formatPrice } from '../utils/format'
import './CartPage.css'

function CartPage() {
  const { user, loading } = useAuth()
  // loading se renombra a cartLoading porque ya hay un loading de useAuth
  const { items, count, subtotal, loading: cartLoading } = useCart()

  return (
    <>
      <PageHeader title="Tu cesta" current="Cesta" />

      <div className="container cart">
        {/* Con sesión, mientras llega la cesta del servidor, para que no se vea "vacía" un instante */}
        {cartLoading ? (
          <p className="cart__loading">Cargando tu cesta…</p>
        ) : items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty__icon">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 4h2l2.4 11h11.2L21 7H6.2" />
                <circle cx="9" cy="19.5" r="1.4" />
                <circle cx="17" cy="19.5" r="1.4" />
              </svg>
            </span>
            <h2 className="cart-empty__title">Tu cesta está vacía</h2>
            <p className="cart-empty__text">
              Todavía no has añadido ningún producto. Echa un vistazo al catálogo y empieza tu compra.
            </p>
            <Link to="/productos" className="btn btn--primary">Ver productos</Link>
          </div>
        ) : (
          <div className="cart__layout">
            <section className="cart__items" aria-label="Productos en la cesta">
              <div className="cart__toolbar">
                <p className="cart__count">
                  <strong>{items.length} {items.length === 1 ? 'producto' : 'productos'}</strong>
                  {' · '}{count} {count === 1 ? 'unidad' : 'unidades'}
                </p>
                <Link to="/productos" className="cart__continue">← Seguir comprando</Link>
              </div>

              {/* key: el id del producto, no el índice, porque al borrar una línea los índices se desplazan */}
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </section>

            <aside className="cart-summary" aria-label="Resumen del pedido">
              <div className="cart-summary__box">
                <h2 className="cart-summary__title">Resumen</h2>
                <div className="cart-summary__row">
                  <span>Subtotal</span>
                  <span className="cart-summary__value">{formatPrice(subtotal)}</span>
                </div>
                {/* Los gastos dependen de domicilio o recogida: se eligen al tramitar */}
                <div className="cart-summary__row cart-summary__row--muted">
                  <span>Gastos de envío</span>
                  <span>Se calculan al elegir la entrega</span>
                </div>
                <div className="cart-summary__total">
                  <span>Total</span>
                  <span className="cart-summary__total-value">{formatPrice(subtotal)}</span>
                </div>
                <Link to="/tramitar-pedido" className="btn btn--primary cart-summary__checkout">
                  Tramitar pedido
                </Link>
                <p className="cart-summary__note">Recogida en tienda sin gastos de envío</p>
              </div>

              {/* Solo para invitados (y cuando ya se sabe si hay sesión, para que no parpadee) */}
              {!loading && !user && (
                <div className="cart-notice">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v5M12 16.5v.5" />
                  </svg>
                  <p>
                    Para tramitar el pedido necesitas <Link to="/iniciar-sesion">iniciar sesión</Link>.
                    Tu cesta se guarda en este navegador y no se perderá.
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </>
  )
}

export default CartPage

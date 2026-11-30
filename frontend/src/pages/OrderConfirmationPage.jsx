import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { apiGet } from '../services/api'
import { formatDate, formatPrice } from '../utils/format'
import './OrderConfirmationPage.css'

// La página lee el :orderId y monta la confirmación con key={orderId}:
// si cambia el pedido, React la crea de nuevo con el estado limpio
function OrderConfirmationPage() {
  const { orderId } = useParams()
  return <OrderConfirmation key={orderId} orderId={orderId} />
}

function OrderConfirmation({ orderId }) {
  const [order, setOrder] = useState(null)
  const [notFound, setNotFound] = useState(false)

  // Datos del pedido: GET /api/orders/{orderId} (solo los ve su dueño; si no, 404)
  useEffect(() => {
    apiGet(`/orders/${orderId}`)
      .then(setOrder)
      .catch(() => setNotFound(true))
  }, [orderId])

  if (notFound) {
    return (
      <div className="container order-confirmation__message">
        <h1>No hemos encontrado este pedido</h1>
        <p>Puede que el número no sea correcto o que el pedido no sea tuyo.</p>
        <Link to="/mis-pedidos" className="btn btn--primary">Ver mis pedidos</Link>
      </div>
    )
  }

  if (!order) return <p className="container order-confirmation__loading">Cargando pedido…</p>

  // Solo se confirma un pedido pagado. Pendiente o cancelado: a la página de pago,
  // que ya sabe pedir la tarjeta o explicar que se ha cancelado
  if (order.status !== 'paid') return <Navigate to={`/pago/${order.id}`} replace />

  const isHome = order.delivery_method === 'home'

  return (
    <div className="container order-confirmation">
      <span className="order-confirmation__icon" aria-hidden="true">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>

      <h1 className="order-confirmation__title">¡Pedido confirmado!</h1>
      <p className="order-confirmation__text">
        Gracias por tu compra. Hemos recibido tu pedido <strong>nº {order.id}</strong> y ya lo
        estamos preparando.
      </p>

      <section className="order-confirmation__card" aria-label={`Resumen del pedido nº ${order.id}`}>
        {/* Datos generales */}
        <dl className="order-confirmation__facts">
          <div>
            <dt>Número de pedido</dt>
            <dd>{order.id}</dd>
          </div>
          <div>
            <dt>Fecha</dt>
            <dd>{formatDate(order.created_at)}</dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd><span className="order-confirmation__badge">Pagado</span></dd>
          </div>
          <div>
            <dt>Entrega</dt>
            <dd>
              {isHome ? 'Envío a domicilio' : 'Recogida en tienda'}
              <span className="order-confirmation__address">
                {isHome
                  ? `${order.shipping_address}, ${order.shipping_postal_code} ${order.shipping_city}`
                  : 'C/Arcos de la Frontera, 1, Córdoba'}
              </span>
            </dd>
          </div>
        </dl>

        {/* Productos */}
        <ul className="order-confirmation__items">
          {order.items.map((item) => (
            <li key={item.product_id} className="order-confirmation__item">
              <span className="order-confirmation__thumb">
                {item.image_url && <img src={item.image_url} alt="" />}
              </span>
              <div className="order-confirmation__item-info">
                <Link to={`/productos/${item.slug}`} className="order-confirmation__item-name">{item.name}</Link>
                <span className="order-confirmation__item-meta">
                  {item.quantity} × {formatPrice(item.unit_price)}
                </span>
              </div>
              <span className="order-confirmation__item-total">
                {formatPrice(item.quantity * item.unit_price)}
              </span>
            </li>
          ))}
        </ul>

        {/* Totales */}
        <dl className="order-confirmation__totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div>
            <dt>Gastos de envío</dt>
            <dd>{isHome ? formatPrice(order.shipping_cost) : 'Gratis'}</dd>
          </div>
          <div className="order-confirmation__total">
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>

      <div className="order-confirmation__actions">
        <Link to="/mis-pedidos" className="btn btn--primary">Ver mis pedidos</Link>
        <Link to="/productos" className="btn btn--secondary">Seguir comprando</Link>
      </div>
    </div>
  )
}

export default OrderConfirmationPage

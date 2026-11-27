import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '../components/PageHeader'
import { apiGet } from '../services/api'
import { formatDate, formatPrice } from '../utils/format'
import './MyOrdersPage.css'

// Texto y color de cada estado del pedido
const STATUS = {
  paid: { label: 'Pagado', className: 'my-orders__status--paid' },
  pending: { label: 'Pendiente de pago', className: 'my-orders__status--pending' },
  cancelled: { label: 'Cancelado', className: 'my-orders__status--cancelled' },
}

// Mis pedidos: historial del usuario con el estado de cada pedido
function MyOrdersPage() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(false)
  const [openIds, setOpenIds] = useState([])   // pedidos con el detalle desplegado

  useEffect(() => {
    apiGet('/orders')
      .then(setOrders)
      .catch(() => setError(true))
  }, [])

  function toggle(id) {
    setOpenIds((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]))
  }

  return (
    <>
      <PageHeader title="Mis pedidos" />

      <div className="container my-orders">
        {error && <p className="my-orders__message">No se han podido cargar tus pedidos. Inténtalo de nuevo más tarde.</p>}
        {!error && !orders && <p className="my-orders__message">Cargando pedidos…</p>}

        {orders && orders.length === 0 && (
          <div className="my-orders__empty">
            <p>Todavía no has hecho ningún pedido.</p>
            <Link to="/productos" className="btn btn--primary">Ver productos</Link>
          </div>
        )}

        {orders && orders.length > 0 && (
          <>
            <p className="my-orders__count">
              <strong>{orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'}</strong> · del más reciente al más antiguo
            </p>

            <ul className="my-orders__list">
              {orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  open={openIds.includes(order.id)}
                  onToggle={() => toggle(order.id)}
                />
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  )
}

// Un pedido: cabecera con los datos principales y, al desplegarlo, sus productos
function OrderCard({ order, open, onToggle }) {
  const isHome = order.delivery_method === 'home'
  const status = STATUS[order.status] ?? { label: order.status, className: '' }
  const detailId = `order-${order.id}-detail`

  return (
    <li className={`my-orders__card ${open ? 'is-open' : ''}`}>
      <div className="my-orders__summary">
        <div className="my-orders__fact">
          <span>Pedido</span>
          <strong>nº {order.id}</strong>
        </div>
        <div className="my-orders__fact">
          <span>Fecha</span>
          <strong>{formatDate(order.created_at)}</strong>
        </div>
        <div className="my-orders__fact">
          <span>Entrega</span>
          <strong>{isHome ? 'A domicilio' : 'Recogida en tienda'}</strong>
        </div>
        <span className={`my-orders__status ${status.className}`}>{status.label}</span>
        <strong className="my-orders__total">{formatPrice(order.total)}</strong>
        <button
          type="button"
          className="my-orders__toggle"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={detailId}
        >
          {open ? 'Ocultar' : 'Ver detalle'}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={open ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
          </svg>
        </button>
      </div>

      {open && (
        <div id={detailId} className="my-orders__detail">
          <ul className="my-orders__items">
            {order.items.map((item) => (
              <li key={item.product_id} className="my-orders__item">
                <span className="my-orders__thumb">
                  {item.image_url && <img src={item.image_url} alt="" />}
                </span>
                <div className="my-orders__item-info">
                  <Link to={`/productos/${item.slug}`}>{item.name}</Link>
                  <span>{item.quantity} × {formatPrice(item.unit_price)}</span>
                </div>
                <strong>{formatPrice(item.quantity * item.unit_price)}</strong>
              </li>
            ))}
          </ul>

          <div className="my-orders__footer">
            <span>
              {isHome
                ? `Envío a ${order.shipping_address}, ${order.shipping_postal_code} ${order.shipping_city}`
                : 'Recogida en tienda: C/Arcos de la Frontera, 1, Córdoba'}
            </span>
            <span className="my-orders__breakdown">
              Subtotal {formatPrice(order.subtotal)} · Envío {isHome ? formatPrice(order.shipping_cost) : 'gratis'} ·{' '}
              <strong>Total {formatPrice(order.total)}</strong>
            </span>
          </div>

          {/* Un pedido sin pagar se puede terminar de pagar */}
          {order.status === 'pending' && (
            <div className="my-orders__pending">
              <span>Este pedido todavía no se ha pagado.</span>
              <Link to={`/pago/${order.id}`} className="btn btn--primary">Completar pago</Link>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export default MyOrdersPage

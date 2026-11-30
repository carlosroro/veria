import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useCart } from '../context/CartContext'
import { apiGet, apiSend } from '../services/api'
import CheckoutSteps from '../components/checkout/CheckoutSteps'
import FormField from '../components/FormField'
import { formatPrice } from '../utils/format'
import { STORE } from '../config/shop'
import './CheckoutPage.css'   // mismo diseño que Tramitar pedido (columnas, cajas y resumen)
import './PaymentPage.css'

const EMPTY_CARD = { card_holder: '', card_number: '', card_expiry: '', card_cvc: '' }

// "4242424242424242" → "4242 4242 4242 4242" (solo cifras, como mucho 19)
function formatCardNumber(value) {
  return value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
}

// "1228" → "12/28"
function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

function PaymentPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { reloadCart } = useCart()

  // Pedido cargado. "id" dice a qué pedido corresponde la respuesta (como en el catálogo)
  const [result, setResult] = useState({ id: null, order: null, error: false })
  const [card, setCard] = useState(EMPTY_CARD)
  const [errors, setErrors] = useState({})     // error de cada campo
  const [message, setMessage] = useState('')   // error que el usuario puede corregir
  const [failure, setFailure] = useState('')   // pago rechazado: el pedido ya está cancelado
  const [sending, setSending] = useState(false)

  // Se pide el pedido al servidor: el total que se paga es el suyo, no uno calculado aquí
  useEffect(() => {
    let ignore = false

    apiGet(`/orders/${orderId}`)
      .then((order) => {
        if (!ignore) setResult({ id: orderId, order, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ id: orderId, order: null, error: true })
      })

    return () => { ignore = true }
  }, [orderId])

  const loading = result.id !== orderId
  const order = result.order

  // Da formato mientras se escribe y solo deja meter cifras donde toca
  function handleChange(event) {
    const { name, value } = event.target
    let formatted = value

    if (name === 'card_number') formatted = formatCardNumber(value)
    if (name === 'card_expiry') formatted = formatExpiry(value)
    if (name === 'card_cvc') formatted = value.replace(/\D/g, '').slice(0, 3)

    setCard({ ...card, [name]: formatted })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setMessage('')
    setSending(true)

    try {
      await apiSend('POST', `/orders/${orderId}/pay`, card)
      // El servidor ha quitado de la cesta lo comprado: se vuelve a pedir
      await reloadCart()
      // replace: con "Atrás" no se vuelve al formulario de un pedido ya pagado
      navigate(`/pedido/${orderId}/confirmacion`, { replace: true })
    } catch (err) {
      if (err.data?.errors) {
        // Datos mal escritos: el pedido sigue pendiente y se pueden corregir
        const fieldErrors = {}
        for (const [field, messages] of Object.entries(err.data.errors)) {
          fieldErrors[field] = messages[0]
        }
        setErrors(fieldErrors)
        setMessage('Revisa los datos de la tarjeta.')
      } else if (err.status === 402 || err.status === 409) {
        // Rechazado o sin stock: el pedido se ha cancelado
        setFailure(err.message)
        setCard(EMPTY_CARD)   // no se dejan los datos de la tarjeta en pantalla
      } else if (err.status === 422) {
        setMessage(err.message)   // por ejemplo, el pedido ya no está pendiente
      } else {
        setMessage('No se ha podido realizar el pago. Inténtalo de nuevo más tarde.')
      }
      setSending(false)
    }
  }

  if (loading) {
    return <p className="container checkout__loading">Cargando el pedido…</p>
  }

  // No existe o es de otro usuario (el servidor responde 404 en los dos casos)
  if (result.error) {
    return (
      <div className="container payment-status">
        <h1 className="payment-status__title">No hemos encontrado este pedido</h1>
        <Link to="/mis-pedidos" className="btn btn--primary">Ver mis pedidos</Link>
      </div>
    )
  }

  // Ya está pagado (por ejemplo, si se escribe la dirección a mano): a la confirmación
  if (order.status === 'paid') {
    return <Navigate to={`/pedido/${orderId}/confirmacion`} replace />
  }

  // Cancelado ahora (pago rechazado o sin stock) o antes
  if (failure || order.status === 'cancelled') {
    return (
      <>
        <CheckoutSteps current={3} />
        <div className="container payment-status">
          <span className="payment-status__icon">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M9 9l6 6M15 9l-6 6" />
            </svg>
          </span>
          <h1 className="payment-status__title">Pedido cancelado</h1>
          <p className="payment-status__text">
            {failure || 'Este pedido está cancelado y ya no se puede pagar. Tus productos siguen en la cesta.'}
          </p>
          <Link to="/cesta" className="btn btn--primary">Volver a la cesta</Link>
        </div>
      </>
    )
  }

  const isHome = order.delivery_method === 'home'

  return (
    <>
      <CheckoutSteps current={3} />

      <div className="container checkout">
        <h1 className="checkout__title">Pago</h1>

        <div className="checkout__layout">
          <form className="checkout__form" onSubmit={handleSubmit}>
            <fieldset className="checkout__box">
              <legend className="checkout__legend">Datos de la tarjeta</legend>

              <p className="payment-notice">
                <strong>Pago simulado:</strong> no se realiza ningún cargo real ni se guardan los datos
                de la tarjeta. Prueba con 4242 4242 4242 4242 (se acepta) o 4200 0000 0000 0000 (se rechaza).
              </p>

              {message && <div className="checkout__alert" role="alert">{message}</div>}

              <FormField
                id="card_holder"
                name="card_holder"
                label="Titular de la tarjeta"
                placeholder="Como aparece en la tarjeta"
                autoComplete="cc-name"
                required
                value={card.card_holder}
                onChange={handleChange}
                error={errors.card_holder}
              />
              <FormField
                id="card_number"
                name="card_number"
                label="Número de tarjeta"
                placeholder="1234 5678 9012 3456"
                autoComplete="cc-number"
                inputMode="numeric"
                required
                value={card.card_number}
                onChange={handleChange}
                error={errors.card_number}
              />

              <div className="checkout__row">
                <FormField
                  id="card_expiry"
                  name="card_expiry"
                  label="Caducidad"
                  placeholder="MM/AA"
                  autoComplete="cc-exp"
                  inputMode="numeric"
                  required
                  value={card.card_expiry}
                  onChange={handleChange}
                  error={errors.card_expiry}
                />
                <FormField
                  id="card_cvc"
                  name="card_cvc"
                  label="CVC"
                  placeholder="3 dígitos"
                  hint="Los 3 números del dorso."
                  autoComplete="cc-csc"
                  inputMode="numeric"
                  required
                  value={card.card_cvc}
                  onChange={handleChange}
                  error={errors.card_cvc}
                />
              </div>

              <button type="submit" className="btn btn--primary payment__submit" disabled={sending}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                {sending ? 'Procesando el pago…' : `Pagar ${formatPrice(order.total)}`}
              </button>
            </fieldset>
          </form>

          <aside className="checkout-summary" aria-label="Resumen del pedido">
            <h2 className="checkout-summary__title">Tu pedido</h2>

            <ul className="checkout-summary__list">
              {order.items.map((item) => (
                <li key={item.product_id} className="checkout-summary__item">
                  <span className="checkout-summary__image">
                    {item.image_url && <img src={item.image_url} alt="" />}
                  </span>
                  <span className="checkout-summary__info">
                    <span className="checkout-summary__name">{item.name}</span>
                    <span className="checkout-summary__meta">{item.quantity} × {formatPrice(item.unit_price)}</span>
                  </span>
                  <span className="checkout-summary__line">{formatPrice(item.unit_price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="payment-delivery">
              <span className="payment-delivery__title">{isHome ? 'Envío a domicilio' : 'Recogida en tienda'}</span>
              <span>
                {isHome
                  ? `${order.shipping_address}, ${order.shipping_postal_code} ${order.shipping_city}`
                  : STORE.address}
              </span>
            </div>

            <div className="checkout-summary__totals">
              <div className="checkout-summary__row">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="checkout-summary__row">
                <span>Gastos de envío</span>
                <span>{isHome ? formatPrice(order.shipping_cost) : 'Gratis'}</span>
              </div>
              <div className="checkout-summary__total">
                <span>Total</span>
                <span className="checkout-summary__total-value">{formatPrice(order.total)}</span>
              </div>
            </div>

            <Link to="/tramitar-pedido" className="checkout-summary__back">← Volver a la entrega</Link>
          </aside>
        </div>
      </div>
    </>
  )
}

export default PaymentPage

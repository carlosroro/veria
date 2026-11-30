import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useCart } from '../context/CartContext'
import { apiSend } from '../services/api'
import CheckoutSteps from '../components/checkout/CheckoutSteps'
import FormField from '../components/FormField'
import { formatPrice } from '../utils/format'
import { SHIPPING_COST, STORE } from '../config/shop'
import './CheckoutPage.css'

const EMPTY_ADDRESS = { shipping_address: '', shipping_city: '', shipping_postal_code: '' }

function CheckoutPage() {
  const { items, subtotal, loading } = useCart()
  const navigate = useNavigate()

  const [delivery, setDelivery] = useState('home')      // 'home' o 'pickup'
  const [address, setAddress] = useState(EMPTY_ADDRESS)
  const [errors, setErrors] = useState({})              // error de cada campo
  const [message, setMessage] = useState('')            // error general
  const [sending, setSending] = useState(false)

  const isHome = delivery === 'home'
  const shipping = isHome ? SHIPPING_COST : 0

  function handleChange(event) {
    const { name, value } = event.target
    setAddress({ ...address, [name]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setMessage('')
    setSending(true)

    // Solo se envía la forma de entrega y la dirección: los productos,
    // los precios y el total los saca el servidor de la cesta guardada
    const body = isHome
      ? { delivery_method: 'home', ...address }
      : { delivery_method: 'pickup' }

    try {
      const order = await apiSend('POST', '/orders', body)
      navigate(`/pago/${order.id}`)
    } catch (err) {
      if (err.data?.errors) {
        // Errores de validación: el primer mensaje de cada campo, debajo del campo
        const fieldErrors = {}
        for (const [field, messages] of Object.entries(err.data.errors)) {
          fieldErrors[field] = messages[0]
        }
        setErrors(fieldErrors)
      } else if (err.status === 422) {
        // Cesta vacía o sin stock suficiente: mensaje del servidor
        setMessage(err.message)
      } else {
        setMessage('No se ha podido tramitar el pedido. Inténtalo de nuevo más tarde.')
      }
      setSending(false)
    }
  }

  if (loading) {
    return <p className="container checkout__loading">Cargando tu pedido…</p>
  }

  // Sin productos no hay nada que tramitar: a la cesta
  if (items.length === 0) {
    return <Navigate to="/cesta" replace />
  }

  return (
    <>
      <CheckoutSteps current={2} />

      <div className="container checkout">
        <h1 className="checkout__title">Tramitar pedido</h1>

        {message && (
          <div className="checkout__alert" role="alert">
            {message} <Link to="/cesta">Ir a la cesta</Link>
          </div>
        )}

        <div className="checkout__layout">
          {/* El botón de enviar está en el resumen, fuera del form: se une con form="checkout-form" */}
          <form id="checkout-form" className="checkout__form" onSubmit={handleSubmit}>
            <fieldset className="checkout__box">
              <legend className="checkout__legend">¿Cómo quieres recibir tu pedido?</legend>

              <div className="checkout__options">
                <label className={`checkout-option ${isHome ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="delivery"
                    value="home"
                    checked={isHome}
                    onChange={() => setDelivery('home')}
                  />
                  <span className="checkout-option__body">
                    <span className="checkout-option__title">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
                        <circle cx="7" cy="18" r="1.6" />
                        <circle cx="17" cy="18" r="1.6" />
                      </svg>
                      Envío a domicilio
                    </span>
                    <span className="checkout-option__text">Te lo llevamos a la dirección que indiques.</span>
                    <span className="checkout-option__price">{formatPrice(SHIPPING_COST)}</span>
                  </span>
                </label>

                <label className={`checkout-option ${!isHome ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="delivery"
                    value="pickup"
                    checked={!isHome}
                    onChange={() => setDelivery('pickup')}
                  />
                  <span className="checkout-option__body">
                    <span className="checkout-option__title">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10h16M10 20v-5h4v5" />
                      </svg>
                      Recogida en tienda
                    </span>
                    <span className="checkout-option__text">Recógelo en nuestra tienda de Córdoba.</span>
                    <span className="checkout-option__price">Gratis</span>
                  </span>
                </label>
              </div>
            </fieldset>

            {isHome ? (
              <fieldset className="checkout__box">
                <legend className="checkout__legend">Dirección de envío</legend>

                <FormField
                  id="shipping_address"
                  name="shipping_address"
                  label="Dirección"
                  placeholder="Calle, número, piso y puerta"
                  autoComplete="street-address"
                  required
                  value={address.shipping_address}
                  onChange={handleChange}
                  error={errors.shipping_address}
                />

                <div className="checkout__row">
                  <FormField
                    id="shipping_city"
                    name="shipping_city"
                    label="Ciudad"
                    placeholder="Ej.: Córdoba"
                    autoComplete="address-level2"
                    required
                    value={address.shipping_city}
                    onChange={handleChange}
                    error={errors.shipping_city}
                  />
                  <FormField
                    id="shipping_postal_code"
                    name="shipping_postal_code"
                    label="Código postal"
                    placeholder="Ej.: 14001"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    maxLength={5}
                    required
                    value={address.shipping_postal_code}
                    onChange={handleChange}
                    error={errors.shipping_postal_code}
                  />
                </div>
              </fieldset>
            ) : (
              <div className="checkout__store">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10h16M10 20v-5h4v5" />
                </svg>
                <div>
                  <p className="checkout__store-name">{STORE.name}</p>
                  <p>{STORE.address}</p>
                  <p>{STORE.hours}</p>
                </div>
              </div>
            )}
          </form>

          <aside className="checkout-summary" aria-label="Resumen del pedido">
            <h2 className="checkout-summary__title">Tu pedido</h2>

            <ul className="checkout-summary__list">
              {items.map((item) => (
                <li key={item.id} className="checkout-summary__item">
                  <span className="checkout-summary__image">
                    {item.image_url && <img src={item.image_url} alt="" />}
                  </span>
                  <span className="checkout-summary__info">
                    <span className="checkout-summary__name">{item.name}</span>
                    <span className="checkout-summary__meta">{item.quantity} × {formatPrice(item.price)}</span>
                  </span>
                  <span className="checkout-summary__line">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="checkout-summary__totals">
              <div className="checkout-summary__row">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="checkout-summary__row">
                <span>Gastos de envío</span>
                <span>{isHome ? formatPrice(SHIPPING_COST) : 'Gratis'}</span>
              </div>
              <div className="checkout-summary__total">
                <span>Total</span>
                <span className="checkout-summary__total-value">{formatPrice(subtotal + shipping)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="btn btn--primary checkout-summary__submit"
              disabled={sending}
            >
              {sending ? 'Creando pedido…' : 'Continuar al pago'}
            </button>
            <Link to="/cesta" className="checkout-summary__back">← Volver a la cesta</Link>
          </aside>
        </div>
      </div>
    </>
  )
}

export default CheckoutPage

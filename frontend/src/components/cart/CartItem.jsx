import { Link } from 'react-router'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
import './CartItem.css'

// Una línea de la cesta: imagen, nombre, cantidad, total y botón de eliminar
function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart()

  const url = `/productos/${item.slug}`
  // Ya están en la cesta todas las unidades que hay en stock
  const atMax = item.quantity >= item.stock

  return (
    <article className="cart-item">
      <Link to={url} className="cart-item__image" aria-label={`Ver detalle de ${item.name}`}>
        {item.image_url ? (
          <img src={item.image_url} alt="" />
        ) : (
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="2" />
            <path d="M21 16l-5-5-9 9" />
          </svg>
        )}
      </Link>

      <div className="cart-item__info">
        <Link to={url} className="cart-item__name">{item.name}</Link>
        <span className="cart-item__meta">
          {item.format && `${item.format} · `}{formatPrice(item.price)} / ud
        </span>
        {atMax && (
          <span className="cart-item__warning">Máximo disponible: {item.stock} unidades</span>
        )}
      </div>

      <div className="cart-item__qty" role="group" aria-label={`Cantidad de ${item.name}`}>
        {/* Con 1 unidad se desactiva: para quitar el producto está la papelera */}
        <button
          type="button"
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          disabled={item.quantity <= 1}
          aria-label="Quitar una unidad"
        >
          −
        </button>
        {/* aria-live: el lector de pantalla anuncia la nueva cantidad */}
        <span aria-live="polite">{item.quantity}</span>
        <button
          type="button"
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          disabled={atMax}
          aria-label={atMax ? 'Añadir una unidad (no hay más stock)' : 'Añadir una unidad'}
        >
          +
        </button>
      </div>

      <span className="cart-item__total">{formatPrice(item.price * item.quantity)}</span>

      <button
        type="button"
        className="cart-item__remove"
        onClick={() => removeItem(item.id)}
        aria-label={`Eliminar ${item.name} de la cesta`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
      </button>
    </article>
  )
}

export default CartItem

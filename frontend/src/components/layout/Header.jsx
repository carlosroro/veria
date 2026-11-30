import { Link, NavLink } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import AccountMenu from './AccountMenu'
import logo from '../../assets/veria-logo.png'
import './Header.css'

function Header() {
  const { user, loading } = useAuth()
  const { count } = useCart()

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__logo" aria-label="Véria, ir al inicio">
          <img src={logo} alt="Véria. Tu compra, más fácil." />
        </Link>

        <nav className="header__nav" aria-label="Principal">
          {/* NavLink añade la clase "active" al enlace de la página actual */}
          <NavLink to="/" end className="header__link">Inicio</NavLink>
          <NavLink to="/quienes-somos" className="header__link">Quiénes somos</NavLink>
          <NavLink to="/productos" className="header__link">Productos</NavLink>
          <NavLink to="/contacto" className="header__link">Contacto</NavLink>
        </nav>

        <div className="header__actions">
          {/* Mientras se comprueba la sesión no se pinta nada, para que no parpadee "Iniciar sesión".
              Con sesión: menú "Hola, …". Sin sesión: enlace para iniciarla */}
          {!loading && (user ? (
            <AccountMenu />
          ) : (
            <NavLink to="/iniciar-sesion" className="header__login">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
              </svg>
              Iniciar sesión
            </NavLink>
          ))}

          <NavLink to="/cesta" className="header__cart" aria-label={`Cesta, ${count} productos`}>
            <span className="header__cart-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 4h2l2.4 11h11.2L21 7H6.2" />
                <circle cx="9" cy="19.5" r="1.4" />
                <circle cx="17" cy="19.5" r="1.4" />
              </svg>
              {/* Solo se muestra si hay algo en la cesta */}
              {count > 0 && <span className="header__cart-count">{count}</span>}
            </span>
            Cesta
          </NavLink>
        </div>
      </div>
    </header>
  )
}

export default Header

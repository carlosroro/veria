import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import AccountMenu from './AccountMenu'
import logo from '../../assets/veria-logo.png'
import './Header.css'

function Header() {
  const { user, loading } = useAuth()
  const { count } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)   // menú desplegable del móvil
  const toggleRef = useRef(null)

  // Con el menú abierto, Escape lo cierra y devuelve el foco al botón
  useEffect(() => {
    if (!menuOpen) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  // Al pulsar cualquier enlace del menú (también los del menú de la cuenta), se cierra
  function handleMenuClick(event) {
    if (event.target.closest('a')) setMenuOpen(false)
  }

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__logo" aria-label="Véria, ir al inicio" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt="Véria. Tu compra, más fácil." />
        </Link>

        {/* En el móvil este bloque se pliega y se abre con el botón de menú */}
        <div id="menu-principal" className={`header__menu ${menuOpen ? 'is-open' : ''}`} onClick={handleMenuClick}>
          <nav className="header__nav" aria-label="Principal">
            {/* NavLink añade la clase "active" al enlace de la página actual */}
            <NavLink to="/" end className="header__link">Inicio</NavLink>
            <NavLink to="/quienes-somos" className="header__link">Quiénes somos</NavLink>
            <NavLink to="/productos" className="header__link">Productos</NavLink>
            <NavLink to="/contacto" className="header__link">Contacto</NavLink>
          </nav>

          <div className="header__account">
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
          </div>
        </div>

        {/* La cesta queda siempre a la vista, también con el menú plegado */}
        <NavLink to="/cesta" className="header__cart" aria-label={`Cesta, ${count} productos`} onClick={() => setMenuOpen(false)}>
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

        {/* Botón de menú: solo se ve en pantallas estrechas */}
        <button
          ref={toggleRef}
          type="button"
          className="header__toggle"
          aria-controls="menu-principal"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
    </header>
  )
}

export default Header

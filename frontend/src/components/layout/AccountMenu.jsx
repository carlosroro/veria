import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import './AccountMenu.css'

// Botón "Hola, Lucía" con su menú desplegable
function AccountMenu() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  // Mientras está abierto: se cierra al hacer clic fuera o al pulsar Escape
  useEffect(() => {
    if (!open) return

    function handleClick(event) {
      if (!menuRef.current.contains(event.target)) setOpen(false)
    }
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  async function handleLogout() {
    setOpen(false)
    await logout()
    navigate('/')
  }

  const firstName = user.name.split(' ')[0]

  return (
    <div className="account" ref={menuRef}>
      <button
        type="button"
        className="account__button"
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen(!open)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </svg>
        <span className="account__name">Hola, {firstName}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul id="account-menu" className="account__menu">
          <li><Link to="/mis-pedidos" onClick={() => setOpen(false)}>Mis pedidos</Link></li>
          {isAdmin && (
            <li><Link to="/admin" onClick={() => setOpen(false)}>Panel de administración</Link></li>
          )}
          <li><button type="button" onClick={handleLogout}>Cerrar sesión</button></li>
        </ul>
      )}
    </div>
  )
}

export default AccountMenu

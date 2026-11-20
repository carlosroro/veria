import { Link, NavLink, Outlet } from 'react-router'
import logo from '../../assets/veria-logo.png'
import AccountMenu from '../layout/AccountMenu'
import './AdminLayout.css'

// Secciones del menú lateral del panel
const SECTIONS = [
  {
    to: '/admin',
    label: 'Resumen',
    end: true,   // "Resumen" solo se marca en /admin, no en /admin/categorias
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
  },
  {
    to: '/admin/productos',
    label: 'Productos',
    icon: (
      <>
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
        <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
      </>
    ),
  },
  {
    to: '/admin/categorias',
    label: 'Categorías',
    icon: (
      <>
        <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
        <circle cx="8" cy="8" r="1.5" />
      </>
    ),
  },
]

// Marco común de las pantallas del panel de administración:
// cabecera propia, menú lateral y, a la derecha, la pantalla de la ruta actual
function AdminLayout() {
  return (
    <div className="admin">
      <header className="admin__header">
        <div className="admin__brand">
          <Link to="/admin" aria-label="Véria, ir al panel">
            <img src={logo} alt="Véria" className="admin__logo" />
          </Link>
          <span className="admin__badge">Administración</span>
        </div>

        <div className="admin__header-actions">
          <Link to="/" className="admin__store-link" aria-label="Ver la tienda">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 4h6v6M20 4l-9 9" />
              <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
            <span>Ver la tienda</span>
          </Link>
          <AccountMenu />
        </div>
      </header>

      <div className="admin__body">
        <nav className="admin__sidebar" aria-label="Panel de administración">
          <span className="admin__sidebar-title">Gestión</span>
          {SECTIONS.map((section) => (
            <NavLink key={section.to} to={section.to} end={section.end} className="admin__nav-link">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {section.icon}
              </svg>
              {section.label}
            </NavLink>
          ))}
        </nav>

        <main className="admin__main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout

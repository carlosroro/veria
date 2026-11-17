import { Link } from 'react-router'
import './PageHeader.css'

// Cabecera de las páginas interiores: título centrado y ruta "Inicio · Página".
// Uso: <PageHeader title="Contacto" />
function PageHeader({ title, current = title }) {
  return (
    <div className="page-header">
      <h1 className="page-header__title">{title}</h1>
      <nav className="page-header__breadcrumb" aria-label="Ruta de navegación">
        <Link to="/">Inicio</Link>
        <span aria-hidden="true"> · </span>
        <span aria-current="page">{current}</span>
      </nav>
    </div>
  )
}

export default PageHeader

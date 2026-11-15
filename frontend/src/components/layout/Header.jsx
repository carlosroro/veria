import { Link, NavLink } from 'react-router'

function Header() {
  return (
    <header>
      <Link to="/">Véria</Link>

      <nav>
        {/* NavLink marca automáticamente el enlace de la página actual */}
        <NavLink to="/" end>Inicio</NavLink>
        <NavLink to="/quienes-somos">Quiénes somos</NavLink>
        <NavLink to="/productos">Productos</NavLink>
        <NavLink to="/contacto">Contacto</NavLink>
      </nav>

      <NavLink to="/cesta">Cesta</NavLink>
      <NavLink to="/iniciar-sesion">Iniciar sesión</NavLink>
    </header>
  )
}

export default Header

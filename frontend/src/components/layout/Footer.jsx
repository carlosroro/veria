import { Link } from 'react-router'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__columns">
          <div className="footer__brand">
            <span className="footer__name">Véria</span>
            <span className="footer__slogan">Tu compra, más fácil.</span>
          </div>

          <div className="footer__column">
            <span className="footer__title">Tienda</span>
            <Link to="/">Inicio</Link>
            <Link to="/productos">Productos</Link>
            <Link to="/quienes-somos">Quiénes somos</Link>
            <Link to="/contacto">Contacto</Link>
          </div>

          <div className="footer__column">
            <span className="footer__title">Tu pedido</span>
            <span>Envío a domicilio</span>
            <span>Recogida en tienda</span>
            <Link to="/mis-pedidos">Mis pedidos</Link>
          </div>

          <div className="footer__column">
            <span className="footer__title">Contacto</span>
            <span>C/Arcos de la Frontera, 1</span>
            <span>+34 957 379 710</span>
            <span>veria@gmail.com</span>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 Véria Supermercados</span>
          <span className="footer__legal">
            <span>Aviso legal</span>
            <span>Privacidad</span>
          </span>
        </div>
      </div>
    </footer>
  )
}

export default Footer

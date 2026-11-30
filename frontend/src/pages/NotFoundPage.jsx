import { Link } from 'react-router'
import ilustracion from '../assets/ilustracion-404.svg'
import './NotFoundPage.css'

function NotFoundPage() {
  return (
    <section className="not-found">
      <h1 className="not-found__title">Página no encontrada</h1>

      <img
        className="not-found__image"
        src={ilustracion}
        alt="Ilustración: un ordenador con una señal de aviso, una persona confundida con un portátil, una bolsa de la compra volcada, un enchufe desconectado y un cartel de error 404 con el logotipo de Véria"
      />

      <p className="not-found__text">
        Puede que la dirección esté mal escrita o que la página ya no exista.
        Te ayudamos a volver a tu compra.
      </p>

      <div className="not-found__actions">
        <Link to="/" className="btn btn--primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 11l9-7 9 7" />
            <path d="M5 10v10h14V10" />
          </svg>
          Volver al inicio
        </Link>
        <Link to="/productos" className="btn btn--secondary">Ver productos</Link>
      </div>
    </section>
  )
}

export default NotFoundPage

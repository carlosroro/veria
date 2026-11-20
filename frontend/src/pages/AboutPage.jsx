import { Link } from 'react-router'
import PageHeader from '../components/PageHeader'
import './AboutPage.css'

// Valores de la tienda (sección "Lo que nos mueve")
const VALUES = [
  {
    title: 'Cercanía',
    text: 'Conocemos a nuestros clientes por su nombre y preparamos cada pedido como si fuera para nuestra propia casa.',
    icon: (
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    ),
  },
  {
    title: 'Producto fresco',
    text: 'Trabajamos con proveedores de la zona para que la fruta, la verdura, la carne y el pan lleguen frescos cada día.',
    icon: (
      <>
        <path d="M5 19c0-8 6-13 14-14 0 8-5 14-13 14z" />
        <path d="M5 19l8-8" />
      </>
    ),
  },
  {
    title: 'Compra fácil',
    text: 'Encuentra lo que necesitas en pocos clics y recíbelo en casa o recógelo en la tienda cuando mejor te venga.',
    icon: (
      <>
        <path d="M3 4h2l2.4 11h11.2L21 7H6.2" />
        <circle cx="9" cy="19.5" r="1.4" />
        <circle cx="17" cy="19.5" r="1.4" />
      </>
    ),
  },
]

function AboutPage() {
  return (
    <>
      <PageHeader title="Quiénes somos" />

      <div className="about">
        {/* Nuestra historia */}
        <section className="about__intro">
          <div className="about__intro-text">
            <span className="about__eyebrow">Nuestra historia</span>
            <h2 className="about__heading">Tu supermercado de siempre, ahora también online</h2>
            <p>
              Véria nació como un supermercado de barrio en la calle Arcos de la Frontera, en
              Córdoba. Desde el primer día nos propusimos lo mismo: buen producto, precios justos
              y un trato cercano con cada vecino.
            </p>
            <p>
              Ahora damos un paso más con nuestra tienda online: haz tu compra cuando quieras y
              elige si te la llevamos a casa o si prefieres recogerla en la tienda, sin gastos de
              envío.
            </p>
          </div>

          {/* Hueco para la foto de la tienda o del equipo (pendiente) */}
          <div className="about__image" role="img" aria-label="Imagen de la tienda o del equipo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="2" />
              <path d="M21 16l-5-5-9 9" />
            </svg>
            <span>[Imagen de la tienda o del equipo]</span>
          </div>
        </section>

        {/* Lo que nos mueve */}
        <section className="about__values">
          <h2 className="about__values-title">Lo que nos mueve</h2>
          <div className="about__cards">
            {VALUES.map((value) => (
              <article key={value.title} className="about__card">
                <span className="about__card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {value.icon}
                  </svg>
                </span>
                <h3 className="about__card-title">{value.title}</h3>
                <p className="about__card-text">{value.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Llamada a la acción */}
        <section className="about__cta">
          <div>
            <h2 className="about__cta-title">¿Empezamos tu compra?</h2>
            <p className="about__cta-text">Descubre todo nuestro catálogo, organizado por categorías.</p>
          </div>
          <div className="about__cta-actions">
            <Link to="/productos" className="btn btn--primary">Ver productos</Link>
            <Link to="/contacto" className="btn btn--secondary">Contactar</Link>
          </div>
        </section>
      </div>
    </>
  )
}

export default AboutPage

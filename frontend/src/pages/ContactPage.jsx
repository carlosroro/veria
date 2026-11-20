import PageHeader from '../components/PageHeader'
import './ContactPage.css'

// Datos de contacto (los mismos que aparecen en el pie de página)
const CONTACT_ITEMS = [
  {
    title: 'Dirección',
    lines: ['C/Arcos de la Frontera, 1', '14014 Córdoba'],
    icon: (
      <>
        <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </>
    ),
  },
  {
    title: 'Teléfono',
    lines: [<a key="tel" href="tel:+34957379710">+34 957 379 710</a>],   // se puede pulsar para llamar
    icon: (
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    ),
  },
  {
    title: 'Correo electrónico',
    lines: [<a key="mail" href="mailto:veria@gmail.com">veria@gmail.com</a>],   // abre el correo
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
  },
  {
    title: 'Horario',
    lines: ['Lunes a viernes: 9:00 – 21:30', 'Sábados: 9:00 – 21:00', 'Domingos y festivos: cerrado'],
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  },
]

// Dirección que se busca en Google Maps ("Córdoba, España": hay otra Arcos de la Frontera en Cádiz)
const MAP_ADDRESS = 'Calle Arcos de la Frontera 1, 14014 Córdoba, España'

function ContactPage() {
  return (
    <>
      <PageHeader title="Contacto" />

      <div className="contact">
        <div className="contact__intro">
          <h2 className="contact__heading">Estamos aquí para ayudarte</h2>
          <p className="contact__text">
            Si tienes cualquier duda sobre un producto o un pedido, llámanos, escríbenos o
            pásate por la tienda.
          </p>
        </div>

        <div className="contact__body">
          <ul className="contact__list">
            {CONTACT_ITEMS.map((item) => (
              <li key={item.title} className="contact__item">
                <span className="contact__icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {item.icon}
                  </svg>
                </span>
                <div>
                  <h3 className="contact__item-title">{item.title}</h3>
                  {item.lines.map((line, index) => (
                    <p key={index} className="contact__item-line">{line}</p>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          {/* Mapa de Google Maps incrustado (no necesita clave de API).
              Debajo del iframe hay un aviso: solo se ve si el mapa no carga (sin internet) */}
          <div className="contact__location">
            <div className="contact__map">
              <div className="contact__map-fallback">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
                  <path d="M9 4v14" />
                  <path d="M15 6v14" />
                </svg>
                <span>No se ha podido cargar el mapa</span>
              </div>
              <iframe
                className="contact__map-frame"
                title="Mapa con la ubicación de la tienda Véria"
                src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_ADDRESS)}&z=16&hl=es&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <a
              className="contact__map-link"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_ADDRESS)}`}
              target="_blank"
              rel="noreferrer"
            >
              Abrir en Google Maps
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 4h6v6M20 4l-9 9" />
                <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </>
  )
}

export default ContactPage

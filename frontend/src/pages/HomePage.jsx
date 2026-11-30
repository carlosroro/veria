import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiGet } from '../services/api'
import ProductCard from '../components/ProductCard'
import CategoryIcon from '../components/CategoryIcon'
import heroImage from '../assets/home/portada-cesta.png'
import storeImage from '../assets/home/tienda.png'
import './HomePage.css'

// Contenido fijo de "Así de fácil"
const steps = [
  {
    title: 'Envío a domicilio',
    text: 'Recibe tu pedido en la dirección que indiques al tramitarlo.',
    icon: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 18m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M17 18m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0" />,
  },
  {
    title: 'Recogida en tienda',
    text: 'Pasa a por tu compra sin gastos de envío.',
    icon: <path d="M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10h16M10 20v-5h4v5" />,
  },
  {
    title: 'Pago seguro',
    text: 'Paga con tarjeta al finalizar el pedido.',
    icon: <path d="M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 8 0v4" />,
  },
]

function HomePage() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Pedimos categorías y últimos productos a la vez
    Promise.all([apiGet('/categories'), apiGet('/products?limit=4')])
      .then(([categoriesData, productsData]) => {
        setCategories(categoriesData)
        setProducts(productsData)
      })
      .catch(() => setError('No se han podido cargar los productos. Inténtalo de nuevo más tarde.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      {/* ===== Cabecera de la portada ===== */}
      <section className="home-hero">
        <div className="container home-hero__inner">
          <div className="home-hero__text">
            <span className="home-hero__kicker">Tu supermercado online</span>
            <h1 className="home-hero__title">Tu compra,<br />más fácil.</h1>
            <p className="home-hero__lead">
              Haz tu pedido en unos minutos y elige cómo recibirlo: en casa o listo para recoger en tienda.
            </p>
            <div className="home-hero__actions">
              <Link to="/productos" className="btn btn--primary">Ver productos</Link>
              <a href="#como-funciona" className="btn btn--secondary">Cómo funciona</a>
            </div>
          </div>
          {/* width y height: el navegador reserva el hueco antes de que cargue la foto
              y la página no "salta" al aparecer */}
          <img
            className="home-hero__image"
            src={heroImage}
            alt="Bolsa de la compra con verduras, fruta y pan"
            width="600"
            height="445"
          />
        </div>
      </section>

      <div className="container">
        {error && <p className="home-error">{error}</p>}

        {/* ===== Categorías ===== */}
        <section className="home-section" aria-labelledby="t-cat">
          <div className="home-section__head">
            <h2 id="t-cat" className="home-section__title">Compra por categorías</h2>
            <Link to="/productos" className="home-section__more">Ver todo el catálogo →</Link>
          </div>

          {loading ? (
            <p>Cargando…</p>
          ) : (
            <div className="home-categories">
              {categories.map((category) => (
                // Cada categoría abre el catálogo ya filtrado por ella
                <Link key={category.id} to={`/productos?categorias=${category.slug}`} className="home-category">
                  <span className="home-category__icon">
                    <CategoryIcon slug={category.slug} />
                  </span>
                  <span className="home-category__name">{category.name}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* ===== Novedades: últimos productos añadidos ===== */}
        <section className="home-section" aria-labelledby="t-nov">
          <div className="home-section__head">
            <h2 id="t-nov" className="home-section__title">Novedades</h2>
            <Link to="/productos" className="home-section__more">Ver todos →</Link>
          </div>

          {loading ? (
            <p>Cargando…</p>
          ) : (
            <div className="home-products">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} isNew />
              ))}
            </div>
          )}
        </section>

        {/* ===== Así de fácil ===== */}
        <section id="como-funciona" className="home-section" aria-labelledby="t-como">
          <h2 id="t-como" className="home-section__title">Así de fácil</h2>
          <div className="home-steps">
            {steps.map((step) => (
              <div key={step.title} className="home-step">
                <span className="home-step__icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {step.icon}
                  </svg>
                </span>
                <h3 className="home-step__title">{step.title}</h3>
                <p className="home-step__text">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== Conoce Véria ===== */}
        <section className="home-section home-section--last" aria-labelledby="t-conoce">
          <div className="home-about">
            <div className="home-about__media">
              <img src={storeImage} alt="Fachada de la tienda Véria en Córdoba" />
            </div>
            <div className="home-about__text">
              <h2 id="t-conoce" className="home-section__title home-about__title">Conoce Véria</h2>
              <p>
                Véria nació como un supermercado de barrio en la calle Arcos de la Frontera, en Córdoba.
                Buen producto, precios justos y trato cercano con cada vecino. Ahora, también online.
              </p>
              <Link to="/quienes-somos" className="btn btn--secondary">Quiénes somos →</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

export default HomePage

import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { apiGet } from '../../services/api'
import './AdminSummaryPage.css'

// Pantalla de entrada del panel: cifras del catálogo, productos con poco stock y accesos rápidos
function AdminSummaryPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiGet('/admin/summary')
      .then(setSummary)
      .catch(() => setError('No se ha podido cargar el resumen.'))
  }, [])

  const firstName = user?.name?.split(' ')[0] ?? ''
  const stats = summary?.stats

  // Las cuatro tarjetas de cifras, en el orden del mockup
  const cards = [
    { label: 'Productos activos', value: stats?.active_products, note: 'Visibles en la tienda' },
    { label: 'Productos desactivados', value: stats?.inactive_products, note: 'Ocultos en la tienda' },
    { label: 'Sin stock', value: stats?.out_of_stock, note: 'No se pueden comprar', alert: stats?.out_of_stock > 0 },
    { label: 'Categorías', value: stats?.categories, note: 'En el catálogo' },
  ]

  return (
    <>
      <p className="admin-page__breadcrumb">
        <span aria-current="page">Panel</span>
      </p>
      <h1 className="admin-page__title admin-summary__title">Resumen</h1>
      <p className="admin-summary__intro">
        Hola{firstName && `, ${firstName}`}. Este es el estado del catálogo.
      </p>

      {error && <p className="admin-notice admin-notice--error" role="status">{error}</p>}

      {/* ===== Cifras ===== */}
      <section className="admin-summary__stats" aria-label="Cifras del catálogo">
        {cards.map((card) => (
          <div key={card.label} className="admin-card admin-summary__stat">
            <span className="admin-summary__stat-label">{card.label}</span>
            <strong className={`admin-summary__stat-value ${card.alert ? 'is-alert' : ''}`}>
              {card.value ?? '–'}
            </strong>
            <span className="admin-summary__stat-note">{card.note}</span>
          </div>
        ))}
      </section>

      <div className="admin-summary__columns">
        {/* ===== Productos con poco stock ===== */}
        <section className="admin-card admin-summary__low-stock">
          <div className="admin-summary__card-head">
            <h2>Productos con poco stock</h2>
            <Link to="/admin/productos" className="admin-summary__see-all">
              Ver todos <span aria-hidden="true">→</span>
            </Link>
          </div>

          {!summary && !error && <p className="admin-summary__empty">Cargando…</p>}

          {summary && summary.low_stock.length === 0 && (
            <p className="admin-summary__empty">
              Todos los productos activos tienen más de {summary.low_stock_limit} unidades.
            </p>
          )}

          {summary && summary.low_stock.length > 0 && (
            <div className="admin-summary__table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th className="admin-summary__category">Categoría</th>
                    <th className="admin-table__number">Stock</th>
                    <th className="admin-table__actions"><span className="visually-hidden">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {summary.low_stock.map((product) => (
                    <tr key={product.id}>
                      <td className="admin-table__name">{product.name}</td>
                      <td className="admin-summary__category">{product.category.name}</td>
                      <td className="admin-table__number">
                        <span className={`admin-summary__stock ${product.stock === 0 ? 'is-out' : 'is-low'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="admin-table__actions">
                        <Link to={`/admin/productos/${product.id}/editar`} aria-label={`Editar ${product.name}`}>
                          Editar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ===== Accesos rápidos ===== */}
        <section className="admin-card admin-summary__shortcuts">
          <h2>Accesos rápidos</h2>
          <Link to="/admin/productos/nuevo" className="btn btn--primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nuevo producto
          </Link>
          <Link to="/admin/categorias" className="btn btn--secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nueva categoría
          </Link>
          <Link to="/admin/productos" className="btn btn--secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 8l-9-5-9 5 9 5 9-5z" />
              <path d="M3 8v8l9 5 9-5V8" />
              <path d="M12 13v8" />
            </svg>
            Gestionar productos
          </Link>
        </section>
      </div>
    </>
  )
}

export default AdminSummaryPage

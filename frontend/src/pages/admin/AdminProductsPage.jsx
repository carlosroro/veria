import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { apiGet, apiSend } from '../../services/api'
import { formatPrice } from '../../utils/format'
import './AdminProductsPage.css'

const PAGE_SIZE = 8      // productos por página, como en el mockup
const LOW_STOCK = 5      // a partir de aquí el stock se marca en naranja

// Gestión de productos: listado con búsqueda y filtros, activar/desactivar y borrar
function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  // Aviso al volver del formulario ("… se ha guardado") o tras una acción de la lista
  const location = useLocation()
  const [notice, setNotice] = useState(location.state?.notice ?? null)   // { type: 'ok' | 'error', text }
  const [busyId, setBusyId] = useState(null)      // producto con una acción en curso

  // Filtros (se aplican aquí mismo, sin volver a pedir la lista)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    Promise.all([apiGet('/admin/products'), apiGet('/categories')])
      .then(([productList, categoryList]) => {
        setProducts(productList)
        setCategories(categoryList)
      })
      .catch(() => setNotice({ type: 'error', text: 'No se han podido cargar los productos.' }))
      .finally(() => setLoading(false))
  }, [])

  // ===== Filtrado y paginación =====
  const term = search.trim().toLowerCase()
  const filtered = products.filter((p) =>
    (!term || p.name.toLowerCase().includes(term)) &&
    (!category || p.category.slug === category) &&
    (!status || (status === 'active' ? p.active : !p.active))
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const first = (currentPage - 1) * PAGE_SIZE
  const visible = filtered.slice(first, first + PAGE_SIZE)

  // Al cambiar un filtro se vuelve a la primera página
  function changeFilter(setter) {
    return (event) => {
      setter(event.target.value)
      setPage(1)
    }
  }

  // Sustituye un producto de la lista por su versión actualizada
  function replaceProduct(updated) {
    setProducts((list) => list.map((p) => (p.id === updated.id ? updated : p)))
  }

  // ===== Acciones =====
  async function toggleActive(product) {
    setBusyId(product.id)
    setNotice(null)
    try {
      const updated = await apiSend('PATCH', `/admin/products/${product.id}/active`, { active: !product.active })
      replaceProduct(updated)
      setNotice({
        type: 'ok',
        text: updated.active
          ? `«${updated.name}» vuelve a mostrarse en la tienda.`
          : `«${updated.name}» se ha desactivado: ya no se muestra en la tienda.`,
      })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`¿Borrar «${product.name}»? Esta acción no se puede deshacer.`)) return

    setBusyId(product.id)
    setNotice(null)
    try {
      await apiSend('DELETE', `/admin/products/${product.id}`)
      setProducts((list) => list.filter((p) => p.id !== product.id))
      setNotice({ type: 'ok', text: `«${product.name}» se ha borrado.` })
    } catch (error) {
      setNotice({
        type: 'error',
        text: error.status === 409
          ? `No se puede borrar «${product.name}» porque aparece en pedidos anteriores. Puedes desactivarlo para que deje de mostrarse en la tienda.`
          : error.message,
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <div className="admin-products__top">
        <div>
          <p className="admin-page__breadcrumb">
            <Link to="/admin">Panel</Link> · <span aria-current="page">Productos</span>
          </p>
          <h1 className="admin-page__title">Productos</h1>
        </div>
        <Link to="/admin/productos/nuevo" className="btn btn--primary admin-products__new">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nuevo producto
        </Link>
      </div>

      {notice && (
        <p className={`admin-notice admin-notice--${notice.type}`} role="status">{notice.text}</p>
      )}

      <section className="admin-card admin-products">
        {/* Filtros */}
        <div className="admin-products__filters">
          <label className="admin-products__search">
            <span className="visually-hidden">Buscar por nombre</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input type="search" value={search} onChange={changeFilter(setSearch)} placeholder="Buscar por nombre…" />
          </label>

          <label className="admin-products__select">
            Categoría
            <select value={category} onChange={changeFilter(setCategory)}>
              <option value="">Todas</option>
              {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </label>

          <label className="admin-products__select">
            Estado
            <select value={status} onChange={changeFilter(setStatus)}>
              <option value="">Todos</option>
              <option value="active">Activos</option>
              <option value="inactive">Desactivados</option>
            </select>
          </label>
        </div>

        {/* Tabla */}
        <div className="admin-products__table-wrap">
          <table className="admin-table admin-products__table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th className="admin-table__number">Precio</th>
                <th className="admin-table__number">Stock</th>
                <th>Estado</th>
                <th className="admin-table__actions">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan="6" className="admin-products__empty">Cargando productos…</td></tr>
              )}
              {!loading && visible.length === 0 && (
                <tr><td colSpan="6" className="admin-products__empty">No hay productos que coincidan con la búsqueda.</td></tr>
              )}

              {visible.map((product) => {
                const busy = busyId === product.id
                const stockClass = product.stock === 0
                  ? 'is-out'
                  : product.stock <= LOW_STOCK ? 'is-low' : ''

                return (
                  <tr key={product.id} className={product.active ? '' : 'is-inactive'}>
                    <td>
                      <div className="admin-products__product">
                        <span className="admin-products__thumb">
                          {product.image_url && <img src={product.image_url} alt="" />}
                        </span>
                        <div>
                          <span className="admin-table__name">{product.name}</span>
                          {product.format && <span className="admin-products__format">{product.format}</span>}
                        </div>
                      </div>
                    </td>
                    <td>{product.category.name}</td>
                    <td className="admin-table__number"><strong>{formatPrice(product.price)}</strong></td>
                    <td className={`admin-table__number admin-products__stock ${stockClass}`}>{product.stock}</td>
                    <td>
                      <span className={`admin-products__status ${product.active ? 'is-active' : ''}`}>
                        {product.active ? 'Activo' : 'Desactivado'}
                      </span>
                    </td>
                    <td className="admin-table__actions">
                      <Link
                        to={`/admin/productos/${product.id}/editar`}
                        className="icon-button"
                        aria-label={`Editar ${product.name}`}
                        title="Editar"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 20h4L19 9l-4-4L4 16z" />
                          <path d="M13.5 6.5l4 4" />
                        </svg>
                      </Link>

                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => toggleActive(product)}
                        disabled={busy}
                        aria-label={`${product.active ? 'Desactivar' : 'Activar'} ${product.name}`}
                        title={product.active ? 'Desactivar (deja de mostrarse en la tienda)' : 'Activar'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          {product.active ? (
                            <>
                              <path d="M3 3l18 18" />
                              <path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.5 7.6C4.3 9.2 3 12 3 12s4 6 9 6a9 9 0 0 0 3.4-.7" />
                            </>
                          ) : (
                            <>
                              <path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6z" />
                              <circle cx="12" cy="12" r="2.5" />
                            </>
                          )}
                        </svg>
                      </button>

                      <button
                        type="button"
                        className="icon-button icon-button--danger"
                        onClick={() => handleDelete(product)}
                        disabled={busy}
                        aria-label={`Borrar ${product.name}`}
                        title="Borrar"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 7h16M10 11v6M14 11v6" />
                          <path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pie: cuántos se muestran y paginación */}
        {!loading && filtered.length > 0 && (
          <div className="admin-products__footer">
            <span>
              Mostrando {first + 1}-{first + visible.length} de {filtered.length} {filtered.length === 1 ? 'producto' : 'productos'}
            </span>
            {totalPages > 1 && (
              <nav className="admin-products__pages" aria-label="Páginas">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={n === currentPage ? 'is-current' : ''}
                    aria-current={n === currentPage ? 'page' : undefined}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                ))}
              </nav>
            )}
          </div>
        )}
      </section>
    </>
  )
}

export default AdminProductsPage

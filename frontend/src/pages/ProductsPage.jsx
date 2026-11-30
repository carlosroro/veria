import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { apiGet } from '../services/api'
import PageHeader from '../components/PageHeader'
import ProductCard from '../components/ProductCard'
import './ProductsPage.css'

const PAGE_SIZE = 12   // productos por página

// Valores que acepta la API en ?sort= ('' = los más recientes)
const SORT_OPTIONS = [
  { value: '', label: 'Más recientes' },
  { value: 'name_asc', label: 'Nombre (A-Z)' },
  { value: 'name_desc', label: 'Nombre (Z-A)' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
]

function ProductsPage() {
  // Los filtros viven en la URL:
  // /productos?categorias=frutas,lacteos&buscar=leche&orden=price_asc&pagina=2
  const [searchParams, setSearchParams] = useSearchParams()
  const selected = searchParams.get('categorias')?.split(',').filter(Boolean) ?? []
  const search = searchParams.get('buscar') ?? ''
  const sort = searchParams.get('orden') ?? ''
  const page = Math.max(1, Number(searchParams.get('pagina')) || 1)

  const [categories, setCategories] = useState([])
  const [searchText, setSearchText] = useState(search)   // lo que se escribe en la caja
  const [result, setResult] = useState({ query: null, products: [], error: null })

  // Categorías de la barra lateral (una sola vez)
  useEffect(() => {
    apiGet('/categories').then(setCategories).catch(() => {})
  }, [])

  // Parámetros para la API, a partir de los de la URL
  const apiParams = new URLSearchParams()
  if (selected.length) apiParams.set('categories', selected.join(','))
  if (search) apiParams.set('search', search)
  if (sort) apiParams.set('sort', sort)
  const apiQuery = apiParams.toString()

  // Pide los productos cada vez que cambian los filtros
  useEffect(() => {
    let ignore = false   // si cambian los filtros antes de que llegue la respuesta, se descarta

    apiGet(`/products?${apiQuery}`)
      .then((products) => {
        if (!ignore) setResult({ query: apiQuery, products, error: null })
      })
      .catch(() => {
        if (!ignore) setResult({ query: apiQuery, products: [], error: 'No se han podido cargar los productos. Inténtalo de nuevo más tarde.' })
      })

    return () => { ignore = true }
  }, [apiQuery])

  // Está cargando mientras la respuesta guardada no sea la de los filtros actuales
  const loading = result.query !== apiQuery
  const products = result.products

  // Paginación en el frontend
  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleProducts = products.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  // Cambia parámetros de la URL. Cualquier cambio de filtro vuelve a la página 1
  function updateParams(changes) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('pagina' in changes)) next.delete('pagina')
    setSearchParams(next)
  }

  function toggleCategory(slug) {
    const next = selected.includes(slug)
      ? selected.filter((s) => s !== slug)
      : [...selected, slug]
    updateParams({ categorias: next.join(',') })
  }

  function clearFilters() {
    setSearchText('')
    updateParams({ categorias: '', buscar: '' })
  }

  function handleSearch(event) {
    event.preventDefault()   // evita que el formulario recargue la página
    updateParams({ buscar: searchText.trim() })
  }

  function goToPage(number) {
    updateParams({ pagina: number > 1 ? String(number) : '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectedCategories = categories.filter((c) => selected.includes(c.slug))
  const hasFilters = selected.length > 0 || search !== ''
  const scope =
    selected.length === 0 ? 'Todas las categorías'
    : selected.length === 1 ? '1 categoría'
    : `${selected.length} categorías`

  return (
    <>
      <PageHeader title="Nuestros productos" current="Productos" />

      <div className="container catalog">
        {/* ===== Barra lateral: categorías ===== */}
        <aside className="catalog__sidebar" aria-label="Categorías">
          <h2 className="catalog__sidebar-title">Categorías</h2>
          <ul className="catalog__categories">
            <li>
              <button
                type="button"
                className={`catalog__category ${selected.length === 0 ? 'is-active' : ''}`}
                aria-pressed={selected.length === 0}
                onClick={() => updateParams({ categorias: '' })}
              >
                Todas
              </button>
            </li>
            {categories.map((category) => {
              const active = selected.includes(category.slug)
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    className={`catalog__category ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleCategory(category.slug)}
                  >
                    {category.name}
                    <span className="catalog__check" aria-hidden="true">
                      {active && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12l5 5 9-10" />
                        </svg>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </aside>

        <div className="catalog__content">
          {/* ===== Buscador ===== */}
          <form className="catalog__search" role="search" onSubmit={handleSearch}>
            <label htmlFor="buscar" className="visually-hidden">Buscar productos</label>
            <div className="catalog__search-box">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              <input
                id="buscar"
                type="search"
                placeholder="Buscar productos…"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
            </div>
            <button type="submit" className="btn btn--primary">Filtrar</button>
          </form>

          {/* ===== Filtros aplicados (etiquetas quitables) ===== */}
          {hasFilters && (
            <div className="catalog__chips" aria-label="Filtros aplicados">
              {selectedCategories.map((category) => (
                <span key={category.id} className="catalog__chip">
                  {category.name}
                  <button type="button" onClick={() => toggleCategory(category.slug)} aria-label={`Quitar filtro ${category.name}`}>✕</button>
                </span>
              ))}
              {search && (
                <span className="catalog__chip">
                  “{search}”
                  <button type="button" onClick={() => { setSearchText(''); updateParams({ buscar: '' }) }} aria-label="Quitar búsqueda">✕</button>
                </span>
              )}
              <button type="button" className="catalog__clear" onClick={clearFilters}>Quitar filtros</button>
            </div>
          )}

          {/* ===== Resultados ===== */}
          <div className="catalog__results">
            <div className="catalog__toolbar">
              <p className="catalog__count">
                <strong>{loading ? '…' : products.length} productos</strong> · {scope}
              </p>
              <label className="catalog__sort">
                Ordenar por
                <select value={sort} onChange={(event) => updateParams({ orden: event.target.value })}>
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {result.error && <p className="catalog__message">{result.error}</p>}

            {loading ? (
              <p className="catalog__message">Cargando productos…</p>
            ) : products.length === 0 && !result.error ? (
              <div className="catalog__message">
                <p>No hay productos que coincidan con los filtros.</p>
                <button type="button" className="btn btn--secondary" onClick={clearFilters}>Quitar filtros</button>
              </div>
            ) : (
              <div className="catalog__grid">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* ===== Paginación ===== */}
            {!loading && totalPages > 1 && (
              <nav className="catalog__pagination" aria-label="Paginación">
                <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Página anterior">‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                  <button
                    key={number}
                    type="button"
                    className={number === currentPage ? 'is-active' : ''}
                    aria-current={number === currentPage ? 'page' : undefined}
                    onClick={() => goToPage(number)}
                  >
                    {number}
                  </button>
                ))}
                <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Página siguiente">›</button>
              </nav>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default ProductsPage

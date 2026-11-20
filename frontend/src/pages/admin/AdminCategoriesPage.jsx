import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import FormField from '../../components/FormField'
import { apiGet, apiSend } from '../../services/api'
import { slugify } from '../../utils/slug'
import './AdminCategoriesPage.css'

// Formulario vacío: crear una categoría nueva
const EMPTY_FORM = { id: null, name: '', slug: '', slugEdited: false }

// Gestión de categorías: listado, alta y edición en la misma pantalla
function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})        // errores de validación de Laravel
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)      // mensaje de éxito o de error general

  const editing = form.id !== null

  // Carga el listado al entrar
  useEffect(() => {
    apiGet('/admin/categories')
      .then(setCategories)
      .catch(() => setLoadError('No se han podido cargar las categorías.'))
      .finally(() => setLoading(false))
  }, [])

  // Al escribir el nombre, el slug se rellena solo… salvo que se haya tocado a mano
  function handleNameChange(event) {
    const name = event.target.value
    setForm((f) => ({ ...f, name, slug: f.slugEdited ? f.slug : slugify(name) }))
  }

  function handleSlugChange(event) {
    setForm((f) => ({ ...f, slug: event.target.value, slugEdited: true }))
  }

  function startEditing(category) {
    setForm({ id: category.id, name: category.name, slug: category.slug, slugEdited: true })
    setErrors({})
    setNotice(null)
  }

  function cancelEditing() {
    setForm(EMPTY_FORM)
    setErrors({})
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setNotice(null)

    const body = { name: form.name, slug: form.slug }

    try {
      if (editing) {
        const updated = await apiSend('PUT', `/admin/categories/${form.id}`, body)
        setCategories((list) => sortByName(list.map((c) => (c.id === updated.id ? updated : c))))
        setNotice({ type: 'ok', text: `Categoría "${updated.name}" guardada.` })
      } else {
        const created = await apiSend('POST', '/admin/categories', body)
        setCategories((list) => sortByName([...list, created]))
        setNotice({ type: 'ok', text: `Categoría "${created.name}" creada.` })
      }
      setForm(EMPTY_FORM)
    } catch (error) {
      if (error.status === 422) {
        setErrors(error.data?.errors ?? {})   // errores de cada campo
      } else {
        setNotice({ type: 'error', text: error.message })
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`¿Borrar la categoría "${category.name}"?`)) return

    setNotice(null)
    try {
      await apiSend('DELETE', `/admin/categories/${category.id}`)
      setCategories((list) => list.filter((c) => c.id !== category.id))
      if (form.id === category.id) setForm(EMPTY_FORM)
      setNotice({ type: 'ok', text: `Categoría "${category.name}" borrada.` })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })   // p. ej. 409: tiene productos
    }
  }

  return (
    <>
      <p className="admin-page__breadcrumb">
        <Link to="/admin">Panel</Link> · <span aria-current="page">Categorías</span>
      </p>
      <h1 className="admin-page__title">Categorías</h1>

      {notice && (
        <p className={`admin-categories__notice admin-categories__notice--${notice.type}`} role="status">
          {notice.text}
        </p>
      )}

      <div className="admin-categories">
        {/* ===== Listado ===== */}
        <section className="admin-card admin-categories__list">
          {loading && <p className="admin-categories__empty">Cargando categorías…</p>}
          {loadError && <p className="admin-categories__empty">{loadError}</p>}

          {!loading && !loadError && (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Slug</th>
                  <th className="admin-table__number">Productos</th>
                  <th className="admin-table__actions">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => {
                  const hasProducts = category.products_count > 0
                  return (
                    <tr key={category.id} className={form.id === category.id ? 'is-editing' : ''}>
                      <td className="admin-table__name">{category.name}</td>
                      <td className="admin-table__slug">{category.slug}</td>
                      <td className="admin-table__number">{category.products_count}</td>
                      <td className="admin-table__actions">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => startEditing(category)}
                          aria-label={`Editar ${category.name}`}
                          title="Editar"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 20h4L19 9l-4-4L4 16z" />
                            <path d="M13.5 6.5l4 4" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button--danger"
                          onClick={() => handleDelete(category)}
                          disabled={hasProducts}
                          aria-label={`Borrar ${category.name}`}
                          title={hasProducts ? 'Tiene productos: no se puede borrar' : 'Borrar'}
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
          )}

          <p className="admin-categories__hint">
            Solo se pueden borrar las categorías que no tienen productos.
          </p>
        </section>

        {/* ===== Alta / edición ===== */}
        <form className="admin-card admin-categories__form" onSubmit={handleSubmit} noValidate>
          <h2>{editing ? 'Editar categoría' : 'Nueva categoría'}</h2>

          <FormField
            id="category-name"
            label="Nombre"
            type="text"
            value={form.name}
            onChange={handleNameChange}
            placeholder="Ej. Congelados"
            error={errors.name?.[0]}
            required
          />

          <FormField
            id="category-slug"
            label="Slug"
            type="text"
            value={form.slug}
            onChange={handleSlugChange}
            placeholder="congelados"
            error={errors.slug?.[0]}
            hint="Se genera a partir del nombre"
          />

          <button type="submit" className="btn btn--primary admin-categories__submit" disabled={saving}>
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear categoría'}
          </button>

          {editing && (
            <button type="button" className="admin-categories__cancel" onClick={cancelEditing}>
              Cancelar
            </button>
          )}
        </form>
      </div>
    </>
  )
}

// Mantiene el listado en orden alfabético, como lo devuelve la API
function sortByName(list) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export default AdminCategoriesPage

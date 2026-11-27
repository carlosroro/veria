import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import FormField from '../../components/FormField'
import { apiGet, apiSendForm } from '../../services/api'
import { slugify } from '../../utils/slug'
import './AdminProductFormPage.css'

const MAX_IMAGE_SIZE = 2 * 1024 * 1024   // 2 MB, igual que en el backend
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Formulario vacío: producto nuevo
const EMPTY_FORM = {
  name: '',
  slug: '',
  slugEdited: false,
  category_id: '',
  format: '',
  price: '',
  stock: '',
  description: '',
  active: true,
}

// Formulario de producto: sirve para crear (/admin/productos/nuevo)
// y para editar (/admin/productos/:id/editar)
function AdminProductFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_FORM)
  const [categories, setCategories] = useState([])
  const [currentImage, setCurrentImage] = useState(null)   // imagen guardada (al editar)
  const [imageFile, setImageFile] = useState(null)         // imagen nueva elegida
  const [preview, setPreview] = useState(null)             // URL temporal para verla antes de guardar

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [errors, setErrors] = useState({})                 // errores de validación de Laravel
  const [notice, setNotice] = useState(null)
  const [saving, setSaving] = useState(false)

  // Carga las categorías y, si se está editando, el producto
  useEffect(() => {
    const requests = [apiGet('/categories')]
    if (id) requests.push(apiGet(`/admin/products/${id}`))

    Promise.all(requests)
      .then(([categoryList, product]) => {
        setCategories(categoryList)
        if (product) {
          setForm({
            name: product.name,
            slug: product.slug,
            slugEdited: true,
            category_id: String(product.category_id),
            format: product.format ?? '',
            price: product.price,
            stock: String(product.stock),
            description: product.description ?? '',
            active: product.active,
          })
          setCurrentImage(product.image_url)
        }
      })
      .catch(() => setLoadError(id ? 'No se ha encontrado el producto.' : 'No se han podido cargar las categorías.'))
      .finally(() => setLoading(false))
  }, [id])

  // Libera la URL temporal de la vista previa cuando cambia o al salir
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  // Al corregir un campo, su error desaparece
  function clearErrors(...names) {
    setErrors((e) => {
      const rest = { ...e }
      names.forEach((name) => delete rest[name])
      return rest
    })
  }

  function setField(name) {
    return (event) => {
      setForm((f) => ({ ...f, [name]: event.target.value }))
      clearErrors(name)
    }
  }

  // Al escribir el nombre, el slug se rellena solo… salvo que se haya tocado a mano
  function handleNameChange(event) {
    const name = event.target.value
    setForm((f) => ({ ...f, name, slug: f.slugEdited ? f.slug : slugify(name) }))
    clearErrors('name', ...(form.slugEdited ? [] : ['slug']))
  }

  function handleSlugChange(event) {
    setForm((f) => ({ ...f, slug: event.target.value, slugEdited: true }))
    clearErrors('slug')
  }

  // Comprueba la imagen aquí mismo para avisar antes de enviar
  function handleImageChange(event) {
    const file = event.target.files[0]
    event.target.value = ''   // permite volver a elegir el mismo archivo
    if (!file) return

    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((e) => ({ ...e, image: ['La imagen debe ser JPG, PNG o WEBP.'] }))
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setErrors((e) => ({ ...e, image: ['La imagen no puede pesar más de 2 MB.'] }))
      return
    }

    clearErrors('image')
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setNotice(null)

    const data = new FormData()
    data.append('name', form.name)
    data.append('slug', form.slug)
    data.append('category_id', form.category_id)
    data.append('format', form.format)
    data.append('price', form.price)
    data.append('stock', form.stock)
    data.append('description', form.description)
    data.append('active', form.active ? '1' : '0')
    if (imageFile) data.append('image', imageFile)

    try {
      let product
      if (editing) {
        data.append('_method', 'PUT')   // PHP no lee archivos en un PUT: se envía como POST
        product = await apiSendForm(`/admin/products/${id}`, data)
      } else {
        product = await apiSendForm('/admin/products', data)
      }

      navigate('/admin/productos', {
        state: {
          notice: {
            type: 'ok',
            text: editing ? `«${product.name}» se ha guardado.` : `«${product.name}» se ha creado.`,
          },
        },
      })
    } catch (error) {
      if (error.status === 422) {
        setErrors(error.data?.errors ?? {})
        setNotice({ type: 'error', text: 'Revisa los campos marcados.' })
      } else {
        setNotice({ type: 'error', text: error.message })
      }
      setSaving(false)
    }
  }

  const title = editing ? 'Editar producto' : 'Nuevo producto'
  const imageToShow = preview ?? currentImage

  return (
    <>
      <p className="admin-page__breadcrumb">
        <Link to="/admin">Panel</Link> · <Link to="/admin/productos">Productos</Link> ·{' '}
        <span aria-current="page">{title}</span>
      </p>
      <h1 className="admin-page__title">{title}</h1>

      {notice && (
        <p className={`admin-notice admin-notice--${notice.type}`} role="status">{notice.text}</p>
      )}

      {loading && <p className="product-form__message">Cargando…</p>}
      {loadError && (
        <p className="product-form__message">
          {loadError} <Link to="/admin/productos">Volver a productos</Link>
        </p>
      )}

      {!loading && !loadError && (
        <form className="product-form" onSubmit={handleSubmit} noValidate>
          {/* ===== Datos del producto ===== */}
          <section className="admin-card product-form__card product-form__data">
            <h2>Datos del producto</h2>

            <FormField
              id="product-name"
              label="Nombre"
              type="text"
              value={form.name}
              onChange={handleNameChange}
              placeholder="Ej. Aceite de oliva virgen extra"
              error={errors.name?.[0]}
              required
            />

            <FormField
              id="product-slug"
              label="Slug (dirección web)"
              type="text"
              value={form.slug}
              onChange={handleSlugChange}
              placeholder="aceite-de-oliva-virgen-extra"
              error={errors.slug?.[0]}
              hint={`Se genera a partir del nombre. Ejemplo: /productos/${form.slug || 'aceite-de-oliva-virgen-extra'}`}
            />

            <div className="product-form__row">
              <div className="field">
                <label htmlFor="product-category" className="field__label">Categoría</label>
                <select
                  id="product-category"
                  className={`field__input ${errors.category_id ? 'is-invalid' : ''}`}
                  value={form.category_id}
                  onChange={setField('category_id')}
                  aria-invalid={Boolean(errors.category_id)}
                  aria-describedby={errors.category_id ? 'product-category-error' : undefined}
                  required
                >
                  <option value="">Elige una categoría</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.category_id && (
                  <span id="product-category-error" className="field__error">{errors.category_id[0]}</span>
                )}
              </div>

              <FormField
                id="product-format"
                label="Formato"
                type="text"
                value={form.format}
                onChange={setField('format')}
                placeholder="Ej. 1 L, 500 g, pack 6 x 1 L"
                error={errors.format?.[0]}
                hint="Opcional"
              />
            </div>

            <div className="product-form__row">
              <FormField
                id="product-price"
                label="Precio (€)"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.price}
                onChange={setField('price')}
                placeholder="0,00"
                error={errors.price?.[0]}
                required
              />

              <FormField
                id="product-stock"
                label="Stock (unidades)"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={form.stock}
                onChange={setField('stock')}
                placeholder="0"
                error={errors.stock?.[0]}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="product-description" className="field__label">Descripción</label>
              <textarea
                id="product-description"
                className={`field__input product-form__textarea ${errors.description ? 'is-invalid' : ''}`}
                rows="5"
                value={form.description}
                onChange={setField('description')}
                placeholder="Origen, características y usos recomendados."
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'product-description-error' : undefined}
              />
              {errors.description ? (
                <span id="product-description-error" className="field__error">{errors.description[0]}</span>
              ) : (
                <span className="field__hint">Opcional. Se muestra en la pantalla de detalle del producto.</span>
              )}
            </div>
          </section>

          {/* ===== Columna derecha ===== */}
          <div className="product-form__side">
            <section className="admin-card product-form__card">
              <h2>Imagen</h2>

              <div className={`product-form__image ${imageToShow ? 'has-image' : ''}`}>
                {imageToShow ? (
                  <img src={imageToShow} alt={`Imagen de ${form.name || 'el producto'}`} />
                ) : (
                  <>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 16V4M7 9l5-5 5 5" />
                      <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                    </svg>
                    <span>Sin imagen</span>
                  </>
                )}
              </div>
              <p className="product-form__image-hint">JPG, PNG o WEBP · máx. 2 MB</p>

              <label className="btn btn--secondary product-form__file">
                {imageToShow ? 'Cambiar imagen' : 'Seleccionar archivo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="visually-hidden"
                  aria-describedby={errors.image ? 'product-image-error' : undefined}
                />
              </label>
              {imageFile && <p className="product-form__file-name">{imageFile.name}</p>}
              {errors.image && <p id="product-image-error" className="field__error">{errors.image[0]}</p>}
            </section>

            <section className="admin-card product-form__card">
              <h2>Visibilidad</h2>
              <label className="product-form__check">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) => setForm((f) => ({ ...f, active: event.target.checked }))}
                />
                Producto activo
              </label>
              <p className="product-form__check-hint">
                Si lo desactivas, deja de mostrarse en la tienda pero se conserva en los pedidos.
              </p>
            </section>

            <button type="submit" className="btn btn--primary product-form__submit" disabled={saving}>
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear producto'}
            </button>
            <Link to="/admin/productos" className="product-form__cancel">Cancelar</Link>
          </div>
        </form>
      )}
    </>
  )
}

export default AdminProductFormPage

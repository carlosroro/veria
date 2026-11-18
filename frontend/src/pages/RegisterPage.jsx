import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/FormField'
import './AuthPage.css'

function RegisterPage() {
  const { user, register } = useAuth()
  const location = useLocation()
  const from = location.state?.from ?? '/'

  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})   // { email: 'Ya existe…', … }
  const [generalError, setGeneralError] = useState('')
  const [sending, setSending] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setGeneralError('')

    // Lo que se puede comprobar aquí, se comprueba antes de enviar (el servidor lo valida igualmente)
    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: 'Las contraseñas no coinciden.' })
      return
    }

    setErrors({})
    setSending(true)

    try {
      await register(form)
    } catch (err) {
      if (err.status === 422) {
        // Laravel devuelve { errors: { email: ['…'], password: ['…'] } }: nos quedamos con el primer mensaje de cada campo
        const fieldErrors = {}
        for (const [field, messages] of Object.entries(err.data.errors)) {
          fieldErrors[field] = messages[0]
        }
        setErrors(fieldErrors)
      } else {
        setGeneralError('No se ha podido crear la cuenta. Inténtalo de nuevo más tarde.')
      }
      setSending(false)
    }
  }

  if (user) return <Navigate to={from} replace />

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__intro">
          <h1 className="auth__title">Crea tu cuenta</h1>
          <p className="auth__text">Guarda tu cesta en cualquier dispositivo y consulta tus pedidos.</p>
        </div>

        {generalError && <div className="auth__alert" role="alert">{generalError}</div>}

        <form className="auth__form" onSubmit={handleSubmit}>
          <FormField
            id="name"
            label="Nombre"
            name="name"
            placeholder="Tu nombre"
            autoComplete="name"
            required
            value={form.name}
            onChange={handleChange}
            error={errors.name}
          />
          <FormField
            id="email"
            label="Correo electrónico"
            name="email"
            type="email"
            placeholder="tu@correo.com"
            autoComplete="email"
            required
            value={form.email}
            onChange={handleChange}
            error={errors.email}
          />
          <FormField
            id="password"
            label="Contraseña"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={form.password}
            onChange={handleChange}
            hint="Mínimo 8 caracteres."
            error={errors.password}
          />
          <FormField
            id="password_confirmation"
            label="Repite la contraseña"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            required
            value={form.password_confirmation}
            onChange={handleChange}
            error={errors.password_confirmation}
          />

          <button type="submit" className="auth__submit" disabled={sending}>
            {sending ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth__switch">
          ¿Ya tienes cuenta? <Link to="/iniciar-sesion" state={{ from }}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { apiSend } from '../services/api'
import FormField from '../components/FormField'
import './AuthPage.css'

// Paso 2 de recuperar la contraseña: la página que abre el enlace del correo.
// El enlace trae el código y el correo: /restablecer-contrasena?token=…&email=…
function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const email = searchParams.get('email') ?? ''

  const [form, setForm] = useState({ password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [sending, setSending] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setGeneralError('')

    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: 'Las contraseñas no coinciden.' })
      return
    }

    setErrors({})
    setSending(true)

    try {
      await apiSend('POST', '/reset-password', { token, email, ...form })
      // Al inicio de sesión, con un aviso de que ya está cambiada
      navigate('/iniciar-sesion', { replace: true, state: { passwordReset: true } })
    } catch (err) {
      if (err.status === 422) {
        const fieldErrors = {}
        for (const [field, messages] of Object.entries(err.data.errors)) {
          fieldErrors[field] = messages[0]
        }
        // Los errores del enlace (código o correo) no son de ningún campo del formulario
        if (fieldErrors.token || fieldErrors.email) {
          setGeneralError(fieldErrors.token ?? fieldErrors.email)
        }
        setErrors(fieldErrors)
      } else if (err.status === 429) {
        setGeneralError('Demasiados intentos. Espera un minuto y vuelve a probar.')
      } else {
        setGeneralError('No se ha podido cambiar la contraseña. Inténtalo de nuevo más tarde.')
      }
      setSending(false)
    }
  }

  // Sin código o sin correo, el enlace está incompleto
  if (!token || !email) {
    return (
      <div className="auth">
        <div className="auth__card">
          <div className="auth__intro">
            <h1 className="auth__title">Enlace no válido</h1>
            <p className="auth__text">El enlace para cambiar la contraseña está incompleto o ha caducado.</p>
          </div>
          <Link to="/recuperar-contrasena" className="auth__submit auth__submit--link">Pedir un enlace nuevo</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__intro">
          <h1 className="auth__title">Elige una contraseña nueva</h1>
          <p className="auth__text">Para la cuenta <strong>{email}</strong>.</p>
        </div>

        {generalError && (
          <div className="auth__alert" role="alert">
            {generalError} <Link to="/recuperar-contrasena">Pedir un enlace nuevo</Link>
          </div>
        )}

        <form className="auth__form" onSubmit={handleSubmit}>
          <FormField
            id="password"
            label="Contraseña nueva"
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
            {sending ? 'Guardando…' : 'Cambiar contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ResetPasswordPage

import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/FormField'
import './AuthPage.css'

function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const from = location.state?.from ?? '/'   // a dónde volver después de iniciar sesión
  const fromCheckout = from.startsWith('/tramitar-pedido')
  const passwordReset = location.state?.passwordReset   // viene de cambiar la contraseña

  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSending(true)

    try {
      await login(form)
      // No hace falta navegar: al cambiar user, el <Navigate> de abajo nos lleva a "from"
    } catch (err) {
      if (err.status === 429) {
        setError('Demasiados intentos. Espera un minuto y vuelve a probar.')
      } else if (err.status === 422) {
        // Primer mensaje de error que devuelve Laravel
        setError(Object.values(err.data.errors)[0][0])
      } else {
        setError('No se ha podido iniciar sesión. Inténtalo de nuevo más tarde.')
      }
      setSending(false)
    }
  }

  // Con la sesión ya iniciada, esta página no tiene sentido
  if (user) return <Navigate to={from} replace />

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__intro">
          <h1 className="auth__title">Inicia sesión</h1>
          <p className="auth__text">Accede a tu cuenta para tramitar pedidos y ver tu historial.</p>
        </div>

        {passwordReset && (
          <div className="auth__notice" role="status">Tu contraseña se ha cambiado. Ya puedes iniciar sesión con la nueva.</div>
        )}

        {fromCheckout && (
          <div className="auth__notice">Inicia sesión para tramitar tu pedido. Los productos de tu cesta se mantendrán.</div>
        )}

        {error && <div className="auth__alert" role="alert">{error}</div>}

        <form className="auth__form" onSubmit={handleSubmit}>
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
          />

          {/* Contraseña con botón para mostrarla u ocultarla */}
          <div className="field">
            <label htmlFor="password" className="field__label">Contraseña</label>
            <div className="field__input auth__password">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                  {showPassword && <path d="M4 4l16 16" />}
                </svg>
              </button>
            </div>
          </div>

          <Link to="/recuperar-contrasena" className="auth__forgot">¿Has olvidado tu contraseña?</Link>

          <label className="auth__remember">
            <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} />
            Recordarme en este dispositivo
          </label>

          <button type="submit" className="auth__submit" disabled={sending}>
            {sending ? 'Entrando…' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="auth__switch">
          ¿No tienes cuenta? <Link to="/registro" state={{ from }}>Regístrate</Link>
        </p>
      </div>
    </div>
  )
}

export default LoginPage

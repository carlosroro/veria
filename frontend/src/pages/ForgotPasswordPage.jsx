import { useState } from 'react'
import { Link } from 'react-router'
import { apiSend } from '../services/api'
import FormField from '../components/FormField'
import './AuthPage.css'

// Paso 1 de recuperar la contraseña: se escribe el correo y la API envía un enlace
function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')   // mensaje de la API cuando se ha enviado
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSending(true)

    try {
      const data = await apiSend('POST', '/forgot-password', { email })
      setSent(data.message)
    } catch (err) {
      if (err.status === 429) {
        setError('Demasiados intentos. Espera un minuto y vuelve a probar.')
      } else if (err.status === 422) {
        setError(Object.values(err.data.errors)[0][0])
      } else {
        setError('No se ha podido enviar el correo. Inténtalo de nuevo más tarde.')
      }
    }
    setSending(false)
  }

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__intro">
          <h1 className="auth__title">Recupera tu contraseña</h1>
          <p className="auth__text">Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una contraseña nueva.</p>
        </div>

        {/* La API responde lo mismo exista o no el correo: no se revela quién tiene cuenta */}
        {sent ? (
          <div className="auth__notice" role="status">{sent}</div>
        ) : (
          <>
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
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />

              <button type="submit" className="auth__submit" disabled={sending}>
                {sending ? 'Enviando…' : 'Enviar enlace'}
              </button>
            </form>
          </>
        )}

        <p className="auth__switch">
          <Link to="/iniciar-sesion">Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPasswordPage

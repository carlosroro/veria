import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <>
      <h1>Página no encontrada</h1>
      <Link to="/">Volver al inicio</Link>
    </>
  )
}

export default NotFoundPage

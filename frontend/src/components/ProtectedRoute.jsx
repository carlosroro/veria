import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'

// Envuelve las rutas que necesitan sesión. Con adminOnly, además exige rol admin.
// Ojo: esto solo decide qué se ve. La protección de verdad está en la API (auth:sanctum y admin)
function ProtectedRoute({ adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth()
  const location = useLocation()

  // Todavía no sabemos si hay sesión: esperamos antes de decidir
  if (loading) return <p className="container placeholder">Cargando…</p>

  // Sin sesión: al login, recordando a dónde quería ir
  if (!user) return <Navigate to="/iniciar-sesion" replace state={{ from: location.pathname }} />

  // Con sesión, pero sin permiso: a la portada
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />

  // Todo bien: se pinta la ruta hija
  return <Outlet />
}

export default ProtectedRoute

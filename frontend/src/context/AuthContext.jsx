import { createContext, useContext, useEffect, useState } from 'react'
import { apiGet, apiSend } from '../services/api'

const AuthContext = createContext(null)

// Envuelve toda la app y comparte quién está conectado
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)   // true mientras se comprueba si ya hay sesión

  // Al cargar la web: ¿hay una sesión abierta? (si recargas, sigues conectado)
  useEffect(() => {
    apiGet('/user')
      .then(setUser)
      .catch(() => setUser(null))   // 401: nadie conectado
      .finally(() => setLoading(false))
  }, [])

  async function login(credentials) {
    setUser(await apiSend('POST', '/login', credentials))
  }

  async function register(data) {
    setUser(await apiSend('POST', '/register', data))
  }

  async function logout() {
    await apiSend('POST', '/logout')
    setUser(null)
  }

  const value = { user, loading, isAdmin: user?.role === 'admin', login, register, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook para usarlo en cualquier componente: const { user, logout } = useAuth()
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}

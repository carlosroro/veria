import { Routes, Route } from 'react-router'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import ContactPage from './pages/ContactPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './components/ProtectedRoute'
import MyOrdersPage from './pages/MyOrdersPage'
import AdminPage from './pages/AdminPage'

function App() {
  return (
    <Routes>
      {/* Todas estas páginas comparten cabecera y pie (Layout) */}
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="quienes-somos" element={<AboutPage />} />
        <Route path="productos" element={<ProductsPage />} />
        <Route path="productos/:slug" element={<ProductDetailPage />} />
        <Route path="cesta" element={<CartPage />} />
        <Route path="contacto" element={<ContactPage />} />
        <Route path="iniciar-sesion" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />

        {/* Solo con sesión iniciada */}
        <Route element={<ProtectedRoute />}>
          <Route path="mis-pedidos" element={<MyOrdersPage />} />
        </Route>

        {/* Solo administradores */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="admin" element={<AdminPage />} />
        </Route>

        {/* Cualquier otra dirección → página de error */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App

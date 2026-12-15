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
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './components/ProtectedRoute'
import MyOrdersPage from './pages/MyOrdersPage'
import CheckoutPage from './pages/CheckoutPage'
import PaymentPage from './pages/PaymentPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'
import AdminLayout from './components/admin/AdminLayout'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminSummaryPage from './pages/admin/AdminSummaryPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminProductFormPage from './pages/admin/AdminProductFormPage'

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
        <Route path="recuperar-contrasena" element={<ForgotPasswordPage />} />
        <Route path="restablecer-contrasena" element={<ResetPasswordPage />} />

        {/* Solo con sesión iniciada */}
        <Route element={<ProtectedRoute />}>
          <Route path="mis-pedidos" element={<MyOrdersPage />} />
          <Route path="tramitar-pedido" element={<CheckoutPage />} />
          <Route path="pago/:orderId" element={<PaymentPage />} />
          <Route path="pedido/:orderId/confirmacion" element={<OrderConfirmationPage />} />
        </Route>

        {/* Cualquier otra dirección → página de error */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Panel de administración: solo administradores, con su propio marco (sin cabecera ni pie de la tienda) */}
      <Route element={<ProtectedRoute adminOnly />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminSummaryPage />} />
          <Route path="productos" element={<AdminProductsPage />} />
          <Route path="productos/nuevo" element={<AdminProductFormPage />} />
          <Route path="productos/:id/editar" element={<AdminProductFormPage />} />
          <Route path="categorias" element={<AdminCategoriesPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App

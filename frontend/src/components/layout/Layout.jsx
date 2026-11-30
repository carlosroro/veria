import { Outlet } from 'react-router'
import Header from './Header'
import Footer from './Footer'
import './Layout.css'

function Layout() {
  return (
    <div className="layout">
      <Header />
      {/* Outlet: aquí se pinta la página de la ruta actual */}
      <main className="layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default Layout

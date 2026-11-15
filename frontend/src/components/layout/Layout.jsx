import { Outlet } from 'react-router'
import Header from './Header'
import Footer from './Footer'

function Layout() {
  return (
    <>
      <Header />
      {/* Outlet: aquí se pinta la página de la ruta actual */}
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

export default Layout

import { Link } from 'react-router'

// Provisional: secciones del panel que todavía no están hechas (Resumen y Productos)
function AdminComingSoonPage({ title }) {
  return (
    <>
      <p className="admin-page__breadcrumb">
        <Link to="/admin">Panel</Link> · <span aria-current="page">{title}</span>
      </p>
      <h1 className="admin-page__title">{title}</h1>
      <p className="admin-card" style={{ margin: 0, padding: '18px 20px' }}>En construcción.</p>
    </>
  )
}

export default AdminComingSoonPage

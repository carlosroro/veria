import { Link, useParams } from 'react-router'

// Datos del pedido: GET /api/orders/{orderId} (mismo formato que usa la página de Pago)
function OrderConfirmationPage() {
  const { orderId } = useParams()

  return (
    <div className="container">
      <h1>Pedido {orderId} confirmado</h1>
      <Link to="/mis-pedidos">Ver mis pedidos</Link>
    </div>
  )
}

export default OrderConfirmationPage

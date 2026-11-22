import { useParams } from 'react-router'

function PaymentPage() {
  const { orderId } = useParams()   // el número que va en /pago/:orderId

  return <h1>Pago del pedido {orderId}</h1>
}

export default PaymentPage

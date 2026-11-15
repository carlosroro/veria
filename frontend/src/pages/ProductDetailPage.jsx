import { useParams } from 'react-router'

function ProductDetailPage() {
  // useParams lee los parámetros de la ruta: aquí, el :slug
  const { slug } = useParams()

  return <h1>Detalle de producto: {slug}</h1>
}

export default ProductDetailPage

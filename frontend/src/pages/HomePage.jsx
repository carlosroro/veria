import { useEffect, useState } from 'react'
import { apiGet } from '../services/api'

function HomePage() {
  // Estado: datos que, al cambiar, hacen que React vuelva a pintar la página
  const [categories, setCategories] = useState([])
  const [error, setError] = useState(null)

  // useEffect con [] se ejecuta una vez, al mostrarse la página
  useEffect(() => {
    apiGet('/categories')
      .then(setCategories)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <>
      <h1>Inicio</h1>
      {error && <p>{error}</p>}
      <ul>
        {categories.map((category) => (
          <li key={category.id}>{category.name}</li>
        ))}
      </ul>
    </>
  )
}

export default HomePage

// Icono de cada categoría según su slug (dibujado con SVG, sin imágenes).
// Si se crea una categoría nueva desde el panel, sale el icono genérico
const ICONS = {
  frutas: (
    <>
      <path d="M12 8c-1.5-1-6-1.5-6 4 0 4.5 3 8.5 6 7.5 3 1 6-3 6-7.5 0-5.5-4.5-5-6-4z" />
      <path d="M12 8c0-2 .5-3.5 2-4.5" />
      <path d="M13 6c1.5-1.5 3.5-1.5 4.5-1-.5 1.5-2.5 2.5-4.5 1z" />
    </>
  ),
  verduras: (
    <>
      <path d="M16 8c-1.5-1.5-4-1-5 0L4 18.5c-.6.8.7 2.1 1.5 1.5L16 13c1-1 1.5-3.5 0-5z" />
      <path d="M16 8l2-4M16 8l4-2M16 8l3.5 1" />
      <path d="M9 12l1.5 1.5M7 15l1.5 1.5" />
    </>
  ),
  lacteos: (
    <>
      <path d="M8 2h8v3l2 3v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V8l2-3z" />
      <path d="M6 8h12M8 5h8" />
      <path d="M12 12c-1 1.5-1.5 2.3-1.5 3a1.5 1.5 0 0 0 3 0c0-.7-.5-1.5-1.5-3z" />
    </>
  ),
  carne: (
    <>
      <path d="M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.3 3.43 135 0 0-6.23 6.23" />
      <path d="m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59" />
    </>
  ),
  panaderia: (
    <>
      <path d="M3 15c0-4.5 4-8 9-8s9 3.5 9 8v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path d="M8 10.5l1.5 2.5M12 9.5l1.5 2.5M16 10.5l1.5 2.5" />
    </>
  ),
  bebidas: (
    <>
      <path d="M10 2h4v3c0 1 2 2 2 4v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9c0-2 2-3 2-4z" />
      <path d="M8 12h8M8 17h8" />
    </>
  ),
  despensa: (
    <>
      <rect x="7" y="2.5" width="10" height="3" rx="1" />
      <path d="M8 5.5h8l1.5 2.5v11a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V8z" />
      <circle cx="10" cy="13" r=".8" />
      <circle cx="13.5" cy="12" r=".8" />
      <circle cx="12" cy="15.5" r=".8" />
      <circle cx="14.5" cy="16.5" r=".8" />
      <circle cx="9.5" cy="17" r=".8" />
    </>
  ),
}

// Icono genérico de imagen
const GENERIC = (
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="M21 16l-5-5-9 9" />
  </>
)

function CategoryIcon({ slug, size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[slug] ?? GENERIC}
    </svg>
  )
}

export default CategoryIcon

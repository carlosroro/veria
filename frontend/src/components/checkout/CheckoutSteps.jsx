import './CheckoutSteps.css'

const STEPS = ['Cesta', 'Entrega', 'Pago', 'Confirmación']

// Barra de pasos del pedido. current: número del paso actual (1 a 4)
// Uso: <CheckoutSteps current={2} />
function CheckoutSteps({ current }) {
  return (
    <nav className="steps" aria-label="Pasos del pedido">
      <ol className="steps__list">
        {STEPS.map((label, index) => {
          const number = index + 1
          const done = number < current
          const active = number === current

          return (
            <li
              key={label}
              className={`steps__item ${done ? 'is-done' : ''} ${active ? 'is-active' : ''}`}
              aria-current={active ? 'step' : undefined}
            >
              <span className="steps__circle">
                {done ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                ) : (
                  number
                )}
              </span>
              {label}
              {done && <span className="visually-hidden"> (completado)</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default CheckoutSteps

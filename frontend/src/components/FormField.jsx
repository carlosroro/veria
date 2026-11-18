import './FormField.css'

// Etiqueta + campo + ayuda o error.
// El resto de props (name, type, value, onChange...) pasan directamente al <input>
function FormField({ id, label, error, hint, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">{label}</label>
      <input
        id={id}
        className={`field__input ${error ? 'is-invalid' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span id={`${id}-error`} className="field__error">{error}</span>}
    </div>
  )
}

export default FormField

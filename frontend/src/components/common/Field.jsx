import React, { useId, useState } from 'react'
import { Icon } from './Icon'
import '../../styles/components/Field.css'

export function Field({
  id,
  label,
  type = 'text',
  as = 'input', // 'input' | 'textarea'
  error = '',
  hint = '',
  className = '',
  inputClassName = '',
  children = null,
  ...rest
}) {
  const generatedId = useId()
  const fieldId = id || `field-${generatedId}`
  const errorId = `${fieldId}-error`
  const hintId = `${fieldId}-hint`
  const [showPassword, setShowPassword] = useState(false)

  const isPassword = type === 'password'
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type

  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ') || undefined

  const controlErrorClass = error
    ? as === 'textarea'
      ? 'if-field__textarea--error'
      : 'if-field__input--error'
    : ''

  return (
    <div className={`if-field ${className}`.trim()}>
      {label && (
        <label className="if-field__label" htmlFor={fieldId}>
          {label}
        </label>
      )}
      <div className="if-field__control-wrap">
        {children ? (
          children
        ) : as === 'textarea' ? (
          <textarea
            id={fieldId}
            className={`if-field__textarea ${controlErrorClass} ${inputClassName}`.trim()}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            {...rest}
          />
        ) : (
          <input
            id={fieldId}
            type={resolvedType}
            className={`if-field__input ${
              isPassword ? 'if-field__input--has-toggle' : ''
            } ${controlErrorClass} ${inputClassName}`.trim()}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            {...rest}
          />
        )}
        {isPassword && !children && (
          <button
            type="button"
            className="if-field__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
          </button>
        )}
      </div>
      {hint && !error && (
        <span id={hintId} className="if-field__hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="if-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

import React from 'react'
import '../../styles/components/Button.css'

export function Button({
  children,
  type = 'button',
  variant = 'secondary',
  size = '',
  loading = false,
  disabled = false,
  icon = null,
  className = '',
  onClick,
  id,
  title,
  'aria-label': ariaLabel,
  ...rest
}) {
  const variantClass = variant ? `if-btn--${variant}` : 'if-btn--secondary'
  const sizeClass = size ? `if-btn--${size}` : ''
  const combinedClass = `if-btn ${variantClass} ${sizeClass} ${className}`.trim()

  return (
    <button
      type={type}
      id={id}
      className={combinedClass}
      disabled={disabled || loading}
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      {...rest}
    >
      {loading ? (
        <>
          <span className="if-btn__spinner" aria-hidden="true"></span>
          <span>{children}</span>
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  )
}

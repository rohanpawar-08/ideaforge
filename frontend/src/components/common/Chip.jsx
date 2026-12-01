import React from 'react'
import '../../styles/components/Chip.css'

export function Chip({
  children,
  variant = 'default', // 'default' | 'accent' | 'success' | 'danger' | 'mono'
  className = '',
  onClick,
  type = 'button',
  title,
  ...rest
}) {
  const variantClass = variant && variant !== 'default' ? `if-chip--${variant}` : ''
  const classes = `if-chip ${variantClass} ${className}`.trim()

  if (onClick) {
    return (
      <button type={type} className={classes} onClick={onClick} title={title} {...rest}>
        {children}
      </button>
    )
  }

  return (
    <span className={classes} title={title} {...rest}>
      {children}
    </span>
  )
}

import React from 'react'
import '../../styles/components/Card.css'

export function Card({
  children,
  className = '',
  interactive = false,
  id,
  onClick,
  tabIndex,
  role,
  onKeyDown,
  ...rest
}) {
  const interactiveClass = interactive || onClick ? 'if-card--interactive' : ''
  return (
    <div
      id={id}
      className={`if-card ${interactiveClass} ${className}`.trim()}
      onClick={onClick}
      tabIndex={tabIndex}
      role={role}
      onKeyDown={onKeyDown}
      {...rest}
    >
      {children}
    </div>
  )
}

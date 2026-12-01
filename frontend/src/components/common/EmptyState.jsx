import React from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

export function EmptyState({
  icon = 'folder',
  title = 'No items found',
  description = '',
  actionLabel = '',
  onAction = null,
  className = '',
}) {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '12px',
        padding: '32px 16px',
      }}
    >
      <div style={{ color: 'var(--mu)' }} aria-hidden="true">
        <Icon name={icon} size={32} />
      </div>
      <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '20px', fontWeight: 600 }}>
        {title}
      </h2>
      {description && (
        <p style={{ fontSize: '14px', color: 'var(--mu)', maxWidth: '420px' }}>
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

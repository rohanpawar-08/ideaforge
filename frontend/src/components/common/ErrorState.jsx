import React from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

export function ErrorState({
  message = '',
  onRetry = null,
  retryLabel = 'Retry',
  onDismiss = null,
  dismissLabel = 'Dismiss',
  className = '',
}) {
  if (!message) return null

  return (
    <div
      className={className}
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap',
        padding: '12px 16px',
        borderRadius: 'var(--r-sm)',
        backgroundColor: 'var(--danger-soft)',
        border: '1px solid var(--danger)',
        color: 'var(--danger)',
        fontSize: '14px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
        <Icon name="warning" size={16} />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
      {onDismiss && !onRetry && (
        <Button variant="ghost" size="sm" onClick={onDismiss}>
          {dismissLabel}
        </Button>
      )}
    </div>
  )
}

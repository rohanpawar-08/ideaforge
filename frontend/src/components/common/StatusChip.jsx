import React from 'react'
import { Icon } from './Icon'
import '../../styles/components/StatusChip.css'

const STATUS_META = {
  todo: { label: 'To do', key: 'todo' },
  to_do: { label: 'To do', key: 'todo' },
  in_progress: { label: 'In progress', key: 'in_progress' },
  done: { label: 'Done', key: 'done' },
}

export function StatusChip({ status = 'todo', className = '' }) {
  const normalized = String(status || 'todo').toLowerCase().replace('-', '_')
  const meta = STATUS_META[normalized] || STATUS_META.todo

  return (
    <span className={`if-status-chip if-status-chip--${meta.key} ${className}`.trim()}>
      {meta.key === 'done' ? (
        <Icon name="check" size={12} />
      ) : (
        <span className="if-status-chip__dot" aria-hidden="true" />
      )}
      <span>{meta.label}</span>
    </span>
  )
}

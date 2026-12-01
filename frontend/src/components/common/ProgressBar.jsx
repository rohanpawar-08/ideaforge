import React from 'react'
import '../../styles/components/ProgressBar.css'

export function ProgressBar({
  value = 0,
  max = 100,
  label = '',
  showValue = false,
  variant = 'accent', // 'accent' | 'success'
  className = '',
}) {
  const safeMax = max > 0 ? max : 100
  const clamped = Math.max(0, Math.min(safeMax, Number(value) || 0))
  const percent = Math.round((clamped / safeMax) * 100)
  const fillClass = variant === 'success' ? 'if-progress__fill--success' : ''

  return (
    <div className={`if-progress ${className}`.trim()}>
      {(label || showValue) && (
        <div className="if-progress__header">
          {label && <span>{label}</span>}
          {showValue && <span>{percent}%</span>}
        </div>
      )}
      <div
        className="if-progress__track"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label || 'Progress'}
      >
        <div
          className={`if-progress__fill ${fillClass}`.trim()}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

import React, { useRef } from 'react'
import '../../styles/components/Tabs.css'

export function Tabs({
  tabs = [], // [{ id, label, badge?, icon?, disabled? }]
  activeTab,
  onChange,
  ariaLabel = 'Sections',
  className = '',
}) {
  const listRef = useRef(null)

  React.useEffect(() => {
    const activeEl = listRef.current?.querySelector('[aria-selected="true"]')
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }, [activeTab])

  const handleKeyDown = (e, index) => {
    const enabledTabs = tabs.filter((t) => !t.disabled)
    if (enabledTabs.length === 0) return

    let nextIndex = index
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length
    } else if (e.key === 'Home') {
      nextIndex = 0
    } else if (e.key === 'End') {
      nextIndex = tabs.length - 1
    } else {
      return
    }

    e.preventDefault()
    const targetTab = tabs[nextIndex]
    if (targetTab && !targetTab.disabled) {
      onChange?.(targetTab.id)
      const btn = listRef.current?.querySelectorAll('[role="tab"]')[nextIndex]
      btn?.focus()
    }
  }

  return (
    <div
      ref={listRef}
      className={`if-tabs ${className}`.trim()}
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab, idx) => {
        const isSelected = tab.id === activeTab
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            disabled={tab.disabled}
            className="if-tabs__tab"
            onClick={() => onChange?.(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && tab.badge !== '' && (
              <span className="if-tabs__badge">{tab.badge}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

import React, { useState } from 'react'
import { Icon } from './Icon'
import '../../styles/components/CodeBlock.css'

export function CodeBlock({
  code = '',
  children,
  title = '',
  language = '',
  className = '',
}) {
  const [copied, setCopied] = useState(false)
  const text = typeof code === 'string' && code.length > 0 ? code : typeof children === 'string' ? children : ''

  const handleCopy = async () => {
    if (!text) return
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (err) {
      console.warn('Copy failed:', err)
    }
  }

  const headerLabel = title || language

  return (
    <div className={`if-codeblock ${className}`.trim()}>
      {headerLabel && (
        <div className="if-codeblock__header">
          <span className="if-codeblock__title">{headerLabel}</span>
          <button
            type="button"
            className="if-codeblock__copy"
            onClick={handleCopy}
            aria-label={copied ? 'Copied code' : 'Copy code'}
          >
            <Icon name={copied ? 'check' : 'copy'} size={14} />
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      )}
      <div className={`if-codeblock__body ${!headerLabel ? 'if-codeblock__body--floating' : ''}`}>
        {!headerLabel && (
          <button
            type="button"
            className="if-codeblock__copy if-codeblock__floating-copy"
            onClick={handleCopy}
            aria-label={copied ? 'Copied code' : 'Copy code'}
          >
            <Icon name={copied ? 'check' : 'copy'} size={14} />
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
        <pre className="if-codeblock__pre">
          <code>{text || children}</code>
        </pre>
      </div>
    </div>
  )
}

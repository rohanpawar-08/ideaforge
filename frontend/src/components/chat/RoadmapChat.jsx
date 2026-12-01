import React from 'react'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { Chip } from '../common/Chip'
import { ErrorState } from '../common/ErrorState'
import { Icon } from '../common/Icon'
import '../../styles/components/RoadmapChat.css'

const SUGGESTION_CHIPS = [
  'Why is week 2 focused on auth?',
  'Simplify week 3',
  'Can I use Vue instead of React?',
]

export function RoadmapChat({
  messages = [],
  chatInput = '',
  setChatInput,
  onSendMessage,
  isLoading = false,
  error = null,
  onClearError,
  onApplyChange,
  applyingChangeId = null,
}) {
  return (
    <Card className="if-assistant-card view-fade" id="roadmap-chat-container">
      <div className="if-assistant-header">
        <h2 className="if-assistant-header__title">AI assistant</h2>
        <p className="if-assistant-header__desc">
          Ask questions about your blueprint or request changes before applying them.
        </p>
      </div>

      <div className="if-assistant-messages">
        {messages.length === 0 ? (
          <div className="if-assistant-empty">
            <p style={{ fontSize: '14px', color: 'var(--mu)' }}>
              Try a question or adjustment:
            </p>
            <div className="if-assistant-suggestions">
              {SUGGESTION_CHIPS.map((prompt) => (
                <Chip key={prompt} onClick={(e) => onSendMessage(e, prompt)}>
                  {prompt}
                </Chip>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`if-assistant-row ${
                msg.role === 'user' ? 'if-assistant-row--user' : ''
              }`}
            >
              <div className="if-assistant-avatar" aria-hidden="true">
                {msg.role === 'user' ? 'You' : 'AI'}
              </div>
              <div className="if-assistant-bubble-wrap">
                <div className="if-assistant-bubble">{msg.text}</div>

                {msg.proposed_change && (
                  <div className="if-proposed-card" id={`proposed-change-${msg.id}`}>
                    <div className="if-proposed-card__top">
                      <Chip variant="accent">
                        Proposed change:{' '}
                        {msg.proposed_change.section
                          ? msg.proposed_change.section.replace('_', ' ')
                          : 'blueprint'}
                      </Chip>
                      {msg.applied ? (
                        <Chip variant="success">
                          <Icon name="check" size={12} />
                          <span>Applied</span>
                        </Chip>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => onApplyChange(msg.id, msg.proposed_change)}
                          disabled={applyingChangeId === msg.id}
                          loading={applyingChangeId === msg.id}
                          id={`btn-apply-change-${msg.id}`}
                        >
                          {applyingChangeId === msg.id ? 'Applying...' : 'Apply Change'}
                        </Button>
                      )}
                    </div>
                    {msg.proposed_change.summary && (
                      <p style={{ fontSize: '13px', color: 'var(--mu)' }}>
                        {msg.proposed_change.summary}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="if-assistant-row">
            <div className="if-assistant-avatar" aria-hidden="true">
              AI
            </div>
            <div className="if-assistant-bubble">Analyzing blueprint and formulating response...</div>
          </div>
        )}

        <ErrorState message={error} onDismiss={onClearError} />
      </div>

      <form className="if-assistant-form" onSubmit={onSendMessage}>
        <label htmlFor="roadmap-chat-input" className="sr-only">
          Ask AI assistant
        </label>
        <input
          type="text"
          className="if-assistant-input"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Ask a question or request a change..."
          disabled={isLoading}
          id="roadmap-chat-input"
        />
        <Button
          type="submit"
          variant="primary"
          disabled={!chatInput.trim() || isLoading}
          id="btn-send-roadmap-chat"
        >
          Send
        </Button>
      </form>
    </Card>
  )
}

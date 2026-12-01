import React, { useRef, useEffect } from 'react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Chip } from '../components/common/Chip'
import { ErrorState } from '../components/common/ErrorState'
import { Field } from '../components/common/Field'
import { Icon } from '../components/common/Icon'
import { ProgressBar } from '../components/common/ProgressBar'
import { Tabs } from '../components/common/Tabs'
import { RoadmapGeneratingCard } from '../components/common/Loader'
import '../styles/components/GeneratorPage.css'

const EXAMPLE_IDEAS = [
  {
    label: 'Campus study group finder',
    prompt:
      'A web app for students to find study groups on campus based on courses and schedule.',
  },
  {
    label: 'Subscription renewal tracker',
    prompt:
      'A minimalist personal finance dashboard that tracks subscription expenses and alerts before renewals.',
  },
  {
    label: 'Hospital appointment website',
    prompt:
      'A hospital appointment booking website where patients choose departments, view doctor availability, and manage visits.',
  },
]

const EXPERIENCE_LEVELS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
]

export function GeneratorPage({
  idea,
  setIdea,
  experienceLevel = 'intermediate',
  setExperienceLevel,
  hasStarted,
  messages,
  previousAnswers,
  inputValue,
  setInputValue,
  isLoading,
  error,
  generatorMode,
  setGeneratorMode,
  latestProject = null,
  onContinueProject,
  onStart,
  onSendAnswer,
  onQuickPrompt,
  onRetry,
}) {
  const chatEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (hasStarted) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isLoading, hasStarted])

  useEffect(() => {
    if (hasStarted && !isLoading) {
      inputRef.current?.focus()
    }
  }, [hasStarted, isLoading])

  const modeTabs = [
    { id: 'single', label: 'Single idea', icon: <Icon name="bulb" size={15} /> },
    { id: 'compare', label: 'Compare ideas', icon: <Icon name="scale" size={15} /> },
  ]

  if (hasStarted) {
    return (
      <section className="if-page view-fade">
        <div className="if-page__header">
          <span className="if-label-eyebrow">Scoping session</span>
          <h1 className="if-page__title">Refining your blueprint</h1>
        </div>

        <Card className="if-chat-card">
          <div className="if-chat-messages">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`if-chat-row ${
                  msg.role === 'user' ? 'if-chat-row--user' : ''
                }`}
              >
                <div className="if-chat-avatar" aria-hidden="true">
                  {msg.role === 'user' ? 'You' : 'AI'}
                </div>
                <div className="if-chat-bubble">{msg.text}</div>
              </div>
            ))}

            {isLoading && (
              <div className="if-chat-row">
                <div className="if-chat-avatar" aria-hidden="true">
                  AI
                </div>
                {previousAnswers.length >= 2 ||
                (messages.length > 0 &&
                  /just generate|generate it|skip|you decide|i don't know|whatever/i.test(
                    messages[messages.length - 1]?.text || ''
                  )) ? (
                  <RoadmapGeneratingCard />
                ) : (
                  <div className="if-chat-bubble loading-bubble">
                    <span
                      className="btn-spinner"
                      style={{ width: 14, height: 14 }}
                      aria-hidden="true"
                    />
                    <span className="loading-text">
                      Analyzing project scope and formulating adaptive questions...
                    </span>
                  </div>
                )}
              </div>
            )}

            <ErrorState message={error} onRetry={onRetry} />
            <div ref={chatEndRef} />
          </div>

          <form className="if-chat-form" onSubmit={onSendAnswer}>
            <label htmlFor="clarification-answer-input" className="sr-only">
              Your answer
            </label>
            <input
              ref={inputRef}
              id="clarification-answer-input"
              type="text"
              className="if-chat-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your answer... (or 'you decide' / 'just generate it')"
              disabled={isLoading}
            />
            <Button
              type="submit"
              variant="primary"
              disabled={!inputValue.trim() || isLoading}
            >
              Send
            </Button>
          </form>

          <div className="if-chat-tips">
            <span>
              Tip: Answer simply, or type <em>&ldquo;you decide&rdquo;</em> to generate immediately.
            </span>
            <Chip>
              {previousAnswers.length > 0
                ? `Clarification ${previousAnswers.length} of max 3`
                : 'Adaptive scoping'}
            </Chip>
          </div>
        </Card>
      </section>
    )
  }

  return (
    <section className="if-page view-fade">
      <Tabs
        tabs={modeTabs}
        activeTab={generatorMode}
        onChange={setGeneratorMode}
        ariaLabel="Generator mode"
      />

      <header className="if-page__header">
        <h1 className="if-page__title">What do you want to build?</h1>
        <p className="if-page__subtitle">
          IdeaForge plans, explains, validates and tracks a software project from idea to launch.
        </p>
      </header>

      <Card>
        <form className="if-gen-form" onSubmit={onStart}>
          <Field
            id="idea-input"
            as="textarea"
            label="Project idea"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Describe your idea in plain language — who it is for, what problem it solves, and any key features..."
            style={{ minHeight: '140px' }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                onStart(e)
              }
            }}
          />

          <div className="if-gen-examples">
            <span className="if-gen-examples__label">Examples</span>
            {EXAMPLE_IDEAS.map((ex) => (
              <Chip
                key={ex.label}
                onClick={() => onQuickPrompt(ex.prompt)}
              >
                {ex.label}
              </Chip>
            ))}
          </div>

          <div className="if-exp-group">
            <span className="if-exp-group__label" id="experience-label">
              Your experience
            </span>
            <div
              className="if-segmented"
              role="radiogroup"
              aria-labelledby="experience-label"
            >
              {EXPERIENCE_LEVELS.map((lvl) => {
                const active = experienceLevel === lvl.id
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`if-segmented__btn ${
                      active ? 'if-segmented__btn--active' : ''
                    }`}
                    onClick={() => setExperienceLevel?.(lvl.id)}
                  >
                    {lvl.label}
                  </button>
                )
              })}
            </div>
          </div>

          <ErrorState message={error} onRetry={onRetry} />

          <div className="if-gen-actions">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              id="btn-start-scoping"
              loading={isLoading}
              disabled={!idea.trim() || isLoading}
              icon={<Icon name="arrowRight" size={16} />}
            >
              {isLoading ? 'Generating...' : 'Generate blueprint'}
            </Button>
            <span className="if-gen-shortcut">Ctrl/Cmd + Enter</span>
          </div>
        </form>
      </Card>

      {latestProject && (
        <Card className="if-resume-card">
          <div className="if-resume-card__top">
            <div className="if-resume-card__meta">
              <span className="if-label-eyebrow">Continue where you left off</span>
              <h2 className="if-resume-card__title">
                {latestProject.summary?.title || latestProject.original_idea}
              </h2>
            </div>
            <Button
              variant="secondary"
              onClick={() => onContinueProject?.(latestProject.id)}
              icon={<Icon name="arrowRight" size={15} />}
            >
              Continue building
            </Button>
          </div>
          <ProgressBar
            value={latestProject.progress_percent ?? 0}
            max={100}
            label="Project progress"
            showValue
          />
        </Card>
      )}
    </section>
  )
}

import React from 'react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Chip } from '../components/common/Chip'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorState } from '../components/common/ErrorState'
import { Icon } from '../components/common/Icon'
import { ProgressBar } from '../components/common/ProgressBar'
import { SkeletonHistory } from '../components/common/Loader'
import '../styles/components/HistoryPage.css'

function formatDate(dateString) {
  if (!dateString) return ''
  try {
    const d = new Date(dateString)
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateString
  }
}

function formatLevel(raw) {
  const s = String(raw || 'intermediate').trim()
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()
}

export function HistoryPage({
  roadmaps = [],
  isLoading = false,
  error = null,
  onSelectRoadmap,
  onReset,
  onRetry,
}) {
  return (
    <section className="if-page view-fade">
      <div className="if-projects-header">
        <div className="if-page__header">
          <h1 className="if-page__title">My projects</h1>
          <p className="if-page__subtitle">
            Open a saved project to continue building or review its blueprint.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={onReset}
          id="btn-history-new-idea"
          icon={<Icon name="plus" size={16} />}
        >
          New idea
        </Button>
      </div>

      {isLoading && <SkeletonHistory />}

      <ErrorState message={error} onRetry={onRetry} />

      {!isLoading && !error && roadmaps.length === 0 && (
        <Card>
          <EmptyState
            icon="folder"
            title="No projects yet"
            description="Describe an idea to generate your first project blueprint."
            actionLabel="New idea"
            onAction={onReset}
          />
        </Card>
      )}

      {!isLoading && !error && roadmaps.length > 0 && (
        <div className="if-projects-grid">
          {roadmaps.map((item) => {
            const level = formatLevel(item.summary?.feasibility || 'intermediate')
            const weeks = item.summary?.estimated_weeks || 4
            const percent = Number(item.progress_percent ?? 0)
            const updatedDate = formatDate(item.updated_at || item.created_at)

            return (
              <Card
                key={item.id}
                id={`history-card-${item.id}`}
                className="if-project-card"
                interactive
                onClick={() => onSelectRoadmap(item.id)}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectRoadmap(item.id)
                  }
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="if-project-card__top">
                    <Chip variant="accent">{level}</Chip>
                    <span className="if-project-card__date">{updatedDate}</span>
                  </div>

                  <h2 className="if-project-card__title">
                    {item.summary?.title || item.original_idea}
                  </h2>

                  <div className="if-project-card__meta">
                    <span className="if-project-card__duration">
                      <Icon name="clock" size={14} />
                      {weeks} {weeks === 1 ? 'week' : 'weeks'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <ProgressBar value={percent} max={100} label="Progress" showValue />
                  <div className="if-project-card__footer">
                    <span>Continue building</span>
                    <Icon name="arrowRight" size={15} />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}

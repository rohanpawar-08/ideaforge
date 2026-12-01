import React from 'react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Chip } from '../components/common/Chip'
import { ErrorState } from '../components/common/ErrorState'
import { Field } from '../components/common/Field'
import { Icon } from '../components/common/Icon'
import { Tabs } from '../components/common/Tabs'
import '../styles/components/ComparePage.css'

export function ComparePage({
  compareIdeas,
  onAddIdea,
  onRemoveIdea,
  onUpdateIdea,
  onLoadExamples,
  onCompare,
  isComparing,
  compareError,
  onClearError,
  comparisonResult,
  onResetComparison,
  onPickIdeaForRoadmap,
  generatorMode,
  setGeneratorMode,
  onBackToGenerator,
}) {
  const modeTabs = [
    { id: 'single', label: 'Single idea', icon: <Icon name="bulb" size={15} /> },
    { id: 'compare', label: 'Compare ideas', icon: <Icon name="scale" size={15} /> },
  ]

  const comparisons = comparisonResult?.comparisons || []

  return (
    <section className="if-page view-fade">
      <Tabs
        tabs={modeTabs}
        activeTab={generatorMode}
        onChange={setGeneratorMode}
        ariaLabel="Generator mode"
      />

      {!comparisonResult ? (
        <>
          <header className="if-page__header">
            <h1 className="if-page__title">Compare ideas</h1>
            <p className="if-page__subtitle">
              Evaluate 2 to 3 project ideas side-by-side on feasibility, timeline, and trade-offs.
            </p>
          </header>

          <Card>
            <div className="if-gen-form">
              <div className="if-compare-list">
                {compareIdeas.map((ideaText, idx) => (
                  <div
                    key={idx}
                    className="if-compare-item"
                    id={`compare-idea-box-${idx}`}
                  >
                    <div className="if-compare-item__header">
                      <label
                        htmlFor={`compare-input-${idx}`}
                        className="if-field__label"
                      >
                        Idea {idx + 1}
                      </label>
                      {compareIdeas.length > 2 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveIdea(idx)}
                          id={`btn-remove-idea-${idx}`}
                          icon={<Icon name="x" size={14} />}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    <Field
                      id={`compare-input-${idx}`}
                      as="textarea"
                      value={ideaText}
                      onChange={(e) => onUpdateIdea(idx, e.target.value)}
                      placeholder={
                        idx === 0
                          ? 'e.g. A command-line pomodoro timer in Python'
                          : idx === 1
                          ? 'e.g. A collaborative Kanban web app with real-time updates'
                          : 'e.g. A real-time event streaming analytics engine'
                      }
                      style={{ minHeight: '96px' }}
                      disabled={isComparing}
                    />
                  </div>
                ))}
              </div>

              <div className="if-compare-controls">
                {compareIdeas.length < 3 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={onAddIdea}
                    disabled={isComparing}
                    id="btn-add-idea"
                    icon={<Icon name="plus" size={14} />}
                  >
                    Add 3rd idea
                  </Button>
                )}
                <Chip
                  onClick={onLoadExamples}
                  disabled={isComparing}
                  id="btn-load-compare-examples"
                >
                  Load 3 example ideas
                </Chip>
              </div>

              {isComparing && (
                <div
                  className="compare-loading-skeleton"
                  aria-live="polite"
                  aria-busy="true"
                >
                  <div className="skeleton-cards-row">
                    <div className="skeleton-box skeleton-shimmer" />
                    <div className="skeleton-box skeleton-shimmer" />
                  </div>
                  <div className="skeleton-block skeleton-shimmer" />
                </div>
              )}

              <ErrorState message={compareError} onDismiss={onClearError} />

              <div>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={onCompare}
                  loading={isComparing}
                  disabled={
                    isComparing ||
                    compareIdeas.filter((i) => i.trim()).length < 2
                  }
                  id="btn-submit-compare"
                  icon={<Icon name="scale" size={16} />}
                >
                  {isComparing ? 'Comparing ideas...' : 'Compare ideas'}
                </Button>
              </div>
            </div>
          </Card>
        </>
      ) : (
        <>
          <div className="if-compare-results-header">
            <div className="if-page__header">
              <h1 className="if-page__title">Comparison results</h1>
              <p className="if-page__subtitle">
                Side-by-side evaluation across feasibility, timeline, pros, cons, and risks.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={onResetComparison}
              id="btn-edit-compared-ideas"
              icon={<Icon name="arrowLeft" size={15} />}
            >
              Edit ideas
            </Button>
          </div>

          {comparisonResult.recommendation && (
            <Card className="if-rec-card" id="comparison-recommendation">
              <div className="if-rec-card__header">
                <Chip variant="accent">Recommendation</Chip>
                <h2 className="if-rec-card__title">Architect&apos;s pick</h2>
              </div>
              <p className="if-rec-card__body">{comparisonResult.recommendation}</p>
            </Card>
          )}

          <div className="if-table-scroll">
            <table className="if-compare-table">
              <thead>
                <tr>
                  <th scope="col">Criteria</th>
                  {comparisons.map((item, idx) => (
                    <th key={idx} scope="col" id={`comparison-card-${idx}`}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <Chip>Idea {idx + 1}</Chip>
                        <span>{item.idea}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Feasibility</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>
                      <Chip variant="accent">
                        {item.feasibility || 'Intermediate'}
                      </Chip>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Timeline</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>
                      {item.estimated_weeks}{' '}
                      {item.estimated_weeks === 1 ? 'week' : 'weeks'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Complexity</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>{item.complexity || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Learning curve</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>{item.learning_difficulty || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Portfolio value</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>{item.portfolio_value || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Pros</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>
                      <ul className="if-compare-list-ul">
                        {(item.pros || []).map((pro, pIdx) => (
                          <li key={pIdx}>{pro}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Cons</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>
                      <ul className="if-compare-list-ul">
                        {(item.cons || []).map((con, cIdx) => (
                          <li key={cIdx}>{con}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Key risks</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>
                      {Array.isArray(item.major_risks) && item.major_risks.length > 0 ? (
                        <ul className="if-compare-list-ul">
                          {item.major_risks.map((risk, rIdx) => (
                            <li key={rIdx}>{risk}</li>
                          ))}
                        </ul>
                      ) : (
                        '—'
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Action</th>
                  {comparisons.map((item, idx) => (
                    <td key={idx}>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onPickIdeaForRoadmap(item.idea)}
                        id={`btn-plan-idea-${idx}`}
                      >
                        Plan this idea
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="if-compare-footer">
            <Button variant="secondary" onClick={onResetComparison}>
              Compare different ideas
            </Button>
            <Button variant="ghost" onClick={onBackToGenerator}>
              Back to generator
            </Button>
          </div>
        </>
      )}
    </section>
  )
}

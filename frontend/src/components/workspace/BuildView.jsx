import React, { useState, useEffect, useRef } from 'react'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { Chip } from '../common/Chip'
import { ErrorState } from '../common/ErrorState'
import { Icon } from '../common/Icon'
import { ProgressBar } from '../common/ProgressBar'
import { StatusChip } from '../common/StatusChip'
import '../../styles/components/BuildView.css'

const NEXT_STATUS_MAP = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
}

const STATUS_LABEL_MAP = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
}

export function BuildView({
  roadmap,
  progress,
  onSwitchToBlueprint,
}) {
  const [selectedTask, setSelectedTask] = useState(null)
  const [taskNoteInput, setTaskNoteInput] = useState('')
  const [isSavingNote, setIsSavingNote] = useState(false)
  const [noteSaveStatus, setNoteSaveStatus] = useState('')
  const [statusAnnouncement, setStatusAnnouncement] = useState('')
  const noteDebounceTimerRef = useRef(null)

  const workspace = progress?.workspace
  const isLoading = progress?.isLoading
  const error = progress?.error

  const phases = workspace?.phases || []
  const totalTasks = workspace?.total_tasks ?? progress?.totalTasksCount ?? 0
  const doneTasks = workspace?.done_tasks ?? progress?.completedTasksCount ?? 0
  const inProgressTasks =
    workspace?.in_progress_tasks ??
    phases.reduce(
      (sum, p) => sum + (p.tasks || []).filter((t) => t.status === 'in_progress').length,
      0
    )
  const completionPercent =
    workspace?.completion_percent ?? progress?.progressPercentage ?? 0
  const isCompleted =
    workspace?.is_completed || (totalTasks > 0 && doneTasks === totalTasks)
  const currentPhase = workspace?.current_phase
  const nextTask = workspace?.next_task

  useEffect(() => {
    if (selectedTask) {
      setTaskNoteInput(selectedTask.note || progress?.notes?.[selectedTask.task_id] || '')
      setNoteSaveStatus('')
    }
  }, [selectedTask, progress?.notes])

  useEffect(() => {
    if (!selectedTask) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedTask(null)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selectedTask])

  const handleCycleStatus = (task) => {
    const current = task.status || 'todo'
    const next = NEXT_STATUS_MAP[current] || 'todo'
    setStatusAnnouncement(`${task.task} marked ${STATUS_LABEL_MAP[next]}`)
    progress?.updateTaskStatus(task.task_id, next)
  }

  const handleNoteChange = (e) => {
    const val = e.target.value
    if (val.length > 2000) return
    setTaskNoteInput(val)
    setNoteSaveStatus('saving')

    if (noteDebounceTimerRef.current) {
      clearTimeout(noteDebounceTimerRef.current)
    }

    noteDebounceTimerRef.current = setTimeout(async () => {
      if (selectedTask && progress?.updateTaskNote) {
        setIsSavingNote(true)
        try {
          await progress.updateTaskNote(selectedTask.task_id, val)
          setNoteSaveStatus('saved')
          setTimeout(() => setNoteSaveStatus(''), 2500)
        } catch {
          setNoteSaveStatus('error')
        } finally {
          setIsSavingNote(false)
        }
      }
    }, 600)
  }

  const handleManualSaveNote = async () => {
    if (!selectedTask || !progress?.updateTaskNote) return
    if (noteDebounceTimerRef.current) {
      clearTimeout(noteDebounceTimerRef.current)
    }
    setIsSavingNote(true)
    setNoteSaveStatus('saving')
    try {
      await progress.updateTaskNote(selectedTask.task_id, taskNoteInput)
      setNoteSaveStatus('saved')
      setTimeout(() => setNoteSaveStatus(''), 2500)
    } catch {
      setNoteSaveStatus('error')
    } finally {
      setIsSavingNote(false)
    }
  }

  if (isLoading && !workspace) {
    return (
      <Card id="workspace-loading">
        <p style={{ color: 'var(--mu)' }}>Loading project workspace and progress...</p>
      </Card>
    )
  }

  if (error && !workspace) {
    return (
      <ErrorState
        message={error}
        onRetry={progress?.refreshWorkspace}
        retryLabel="Retry"
      />
    )
  }

  return (
    <div className="if-build view-fade" id="project-build-workspace">
      <div className="sr-only" aria-live="polite" role="status">
        {statusAnnouncement}
      </div>

      {/* Row 1: Progress Card + Up Next Card */}
      <div className="if-build-row1">
        <Card className="if-progress-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span className="if-label-eyebrow">Progress</span>
            <div className="if-progress-card__pct" id="workspace-completion-percent-label">
              {completionPercent}%
            </div>
            <ProgressBar
              value={completionPercent}
              max={100}
              variant={completionPercent === 100 ? 'success' : 'accent'}
              label="Overall build progress"
            />
            <p className="if-progress-card__counts" id="workspace-tasks-done-label">
              {doneTasks} of {totalTasks} tasks done - {inProgressTasks} in progress
            </p>
          </div>

          {currentPhase && (
            <div className="if-progress-card__phase" id="current-phase-card">
              <span className="if-label-eyebrow">Current phase</span>
              <span className="if-progress-card__phase-name">
                Phase {currentPhase.phase_order}: {currentPhase.name}
              </span>
            </div>
          )}
        </Card>

        {isCompleted ? (
          <Card className="if-complete-banner" id="workspace-completed-banner">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Chip variant="success">Complete</Chip>
              <h2 className="if-upnext-card__title">All {totalTasks} tasks done</h2>
              <p className="if-upnext-card__desc">
                Review your deployment checklist and exports in the Blueprint tab before launch.
              </p>
            </div>
            {onSwitchToBlueprint && (
              <Button
                variant="secondary"
                onClick={onSwitchToBlueprint}
                id="btn-view-blueprint-completed"
                icon={<Icon name="file" size={15} />}
              >
                Open blueprint
              </Button>
            )}
          </Card>
        ) : (
          nextTask && (
            <Card className="if-upnext-card" id="up-next-task-card">
              <div className="if-upnext-card__top">
                <div className="if-upnext-card__phase">
                  <span className="if-label-eyebrow">Up next</span>
                  {nextTask.phase_name && (
                    <Chip>
                      Phase {nextTask.phase_order}: {nextTask.phase_name}
                    </Chip>
                  )}
                </div>
                <StatusChip status={nextTask.status} />
              </div>

              <h2 className="if-upnext-card__title">{nextTask.task}</h2>

              {nextTask.description && (
                <p className="if-upnext-card__desc">{nextTask.description}</p>
              )}

              {Array.isArray(nextTask.files_or_modules) &&
                nextTask.files_or_modules.length > 0 && (
                  <div className="if-files-row">
                    {nextTask.files_or_modules.map((f, i) => (
                      <Chip key={i} variant="mono">
                        {f}
                      </Chip>
                    ))}
                  </div>
                )}

              {(nextTask.how_to_test || nextTask.definition_of_done) && (
                <div className="if-detail-boxes">
                  {nextTask.how_to_test && (
                    <div className="if-detail-box">
                      <span className="if-detail-box__label">How to test</span>
                      <p className="if-detail-box__text">{nextTask.how_to_test}</p>
                    </div>
                  )}
                  {nextTask.definition_of_done && (
                    <div className="if-detail-box if-detail-box--done">
                      <span className="if-detail-box__label">Done when</span>
                      <p className="if-detail-box__text">{nextTask.definition_of_done}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="if-upnext-actions">
                {nextTask.status !== 'in_progress' && (
                  <Button
                    variant="primary"
                    onClick={() => progress?.updateTaskStatus(nextTask.task_id, 'in_progress')}
                    id="btn-start-next-task"
                  >
                    Start task
                  </Button>
                )}
                {nextTask.status !== 'done' && (
                  <Button
                    variant="secondary"
                    onClick={() => progress?.updateTaskStatus(nextTask.task_id, 'done')}
                    id="btn-mark-next-task-done"
                    icon={<Icon name="check" size={15} />}
                  >
                    Mark done
                  </Button>
                )}
                <Button variant="ghost" disabled title="Coming soon">
                  <span>Explain this task</span>
                  <Chip>Soon</Chip>
                </Button>
                <Button variant="ghost" disabled title="Coming soon">
                  <span>Copy as prompt</span>
                  <Chip>Soon</Chip>
                </Button>
              </div>
            </Card>
          )
        )}
      </div>

      {/* All Phases List */}
      <section className="if-phases-section" id="workspace-tasks-list">
        <h2 className="if-phases-section__heading">All phases</h2>

        {phases.length === 0 ? (
          <Card>
            <p style={{ color: 'var(--mu)' }}>No tasks found in this blueprint.</p>
          </Card>
        ) : (
          phases.map((phase) => (
            <Card
              key={phase.phase_key}
              className="if-phase-card"
              id={`phase-block-${phase.phase_key}`}
            >
              <div className="if-phase-card__header">
                <div className="if-phase-card__title-group">
                  <div className="if-phase-card__kicker">
                    <Chip>Phase {phase.phase_order}</Chip>
                  </div>
                  <h3 className="if-phase-card__title">{phase.name}</h3>
                  {phase.goal && <p className="if-phase-card__goal">{phase.goal}</p>}
                </div>
                <span className="if-phase-card__count">
                  {phase.done_tasks} / {phase.total_tasks} done
                </span>
              </div>

              <div className="if-task-list">
                {(phase.tasks || []).map((t) => {
                  const status = t.status || 'todo'
                  const isDone = status === 'done'
                  const isInProgress = status === 'in_progress'
                  const hasNote = Boolean(t.note || progress?.notes?.[t.task_id])

                  return (
                    <div
                      key={t.task_id}
                      className="if-task-row"
                      id={`task-row-${t.task_id}`}
                      onClick={() => setSelectedTask(t)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedTask(t)
                        }
                      }}
                    >
                      <button
                        type="button"
                        className={`if-status-btn if-status-btn--${status}`}
                        aria-label={`Cycle status for ${t.task} (currently ${STATUS_LABEL_MAP[status]})`}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCycleStatus(t)
                        }}
                      >
                        {isDone ? (
                          <Icon name="check" size={16} />
                        ) : isInProgress ? (
                          <span className="if-status-btn__dot" aria-hidden="true" />
                        ) : (
                          <span className="if-status-btn__empty" aria-hidden="true" />
                        )}
                      </button>

                      <div className="if-task-row__body">
                        <span
                          className={`if-task-row__title ${
                            isDone ? 'if-task-row__title--done' : ''
                          }`}
                        >
                          {t.task}
                        </span>

                        {Array.isArray(t.files_or_modules) &&
                          t.files_or_modules.length > 0 && (
                            <div className="if-files-row">
                              {t.files_or_modules.slice(0, 4).map((f, fi) => (
                                <Chip key={fi} variant="mono">
                                  {f}
                                </Chip>
                              ))}
                            </div>
                          )}
                      </div>

                      <div className="if-task-row__meta">
                        {hasNote && <Chip>Note</Chip>}
                        <StatusChip status={status} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          ))
        )}
      </section>

      {/* Task Detail Drawer */}
      {selectedTask && (
        <div className="task-drawer-overlay" onClick={() => setSelectedTask(null)}>
          <div
            className="task-drawer-panel"
            onClick={(e) => e.stopPropagation()}
            id="task-detail-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-drawer-title"
          >
            <div className="task-drawer-header">
              <div className="drawer-header-left">
                <Chip>
                  {selectedTask.phase_name || `Phase ${selectedTask.phase_order || ''}`}
                </Chip>
                <StatusChip status={selectedTask.status} />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedTask(null)}
                aria-label="Close task details"
                id="btn-close-task-drawer"
                icon={<Icon name="x" size={16} />}
              />
            </div>

            <div className="task-drawer-body">
              <h2 className="task-drawer-title" id="task-drawer-title">
                {selectedTask.task}
              </h2>

              <div className="task-status-switcher">
                <span className="if-label-eyebrow">Status</span>
                <div className="status-buttons-group">
                  {['todo', 'in_progress', 'done'].map((st) => (
                    <Button
                      key={st}
                      variant={selectedTask.status === st ? 'primary' : 'secondary'}
                      size="sm"
                      id={`btn-set-status-${st.replace('_', '-')}`}
                      onClick={async () => {
                        await progress?.updateTaskStatus(selectedTask.task_id, st)
                        setSelectedTask((prev) => ({ ...prev, status: st }))
                      }}
                    >
                      {STATUS_LABEL_MAP[st]}
                    </Button>
                  ))}
                </div>
              </div>

              {selectedTask.description && (
                <div className="drawer-section">
                  <span className="if-label-eyebrow">Description</span>
                  <p className="drawer-text">{selectedTask.description}</p>
                </div>
              )}

              {Array.isArray(selectedTask.files_or_modules) &&
                selectedTask.files_or_modules.length > 0 && (
                  <div className="drawer-section">
                    <span className="if-label-eyebrow">Files</span>
                    <div className="if-files-row">
                      {selectedTask.files_or_modules.map((f, i) => (
                        <Chip key={i} variant="mono">
                          {f}
                        </Chip>
                      ))}
                    </div>
                  </div>
                )}

              {selectedTask.how_to_test && (
                <div className="if-detail-box">
                  <span className="if-detail-box__label">How to test</span>
                  <p className="if-detail-box__text">{selectedTask.how_to_test}</p>
                </div>
              )}

              {selectedTask.definition_of_done && (
                <div className="if-detail-box if-detail-box--done">
                  <span className="if-detail-box__label">Done when</span>
                  <p className="if-detail-box__text">{selectedTask.definition_of_done}</p>
                </div>
              )}

              <div className="drawer-section drawer-notes-section">
                <div className="notes-header-row">
                  <label htmlFor="task-note-textarea" className="if-label-eyebrow">
                    Developer notes
                  </label>
                  <span className="char-count-label">{taskNoteInput.length} / 2000</span>
                </div>
                <textarea
                  className="notes-textarea"
                  value={taskNoteInput}
                  onChange={handleNoteChange}
                  placeholder="Record implementation findings, decisions, or gotchas..."
                  rows={4}
                  maxLength={2000}
                  id="task-note-textarea"
                />
                <div className="notes-actions-row">
                  <div className="note-feedback-text">
                    {noteSaveStatus === 'saving' && (
                      <span className="saving-text">Saving changes...</span>
                    )}
                    {noteSaveStatus === 'saved' && (
                      <span className="saved-text">Saved</span>
                    )}
                    {noteSaveStatus === 'error' && (
                      <span className="error-text">Failed to save note</span>
                    )}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleManualSaveNote}
                    disabled={isSavingNote}
                    id="btn-manual-save-note"
                  >
                    Save note
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

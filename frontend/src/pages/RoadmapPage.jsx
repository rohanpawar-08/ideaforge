import React, { useState } from 'react'
import { Button } from '../components/common/Button'
import { Chip } from '../components/common/Chip'
import { ErrorState } from '../components/common/ErrorState'
import { Icon } from '../components/common/Icon'
import { Tabs } from '../components/common/Tabs'
import { ProgressTracker } from '../components/roadmap/ProgressTracker'
import { RoadmapOverview } from '../components/roadmap/RoadmapOverview'
import { SetupGuideSection } from '../components/roadmap/SetupGuideSection'
import { BeginnerGuideSection, isBeginnerUser } from '../components/roadmap/BeginnerGuideSection'
import { DatabaseSchemaSection } from '../components/roadmap/DatabaseSchemaSection'
import { MilestonesSection } from '../components/roadmap/MilestonesSection'
import { RoadmapChat } from '../components/chat/RoadmapChat'
import { BlueprintViewer } from '../components/blueprint/BlueprintViewer'
import { DocumentActions } from '../components/documents/DocumentActions'
import { BuildView } from '../components/workspace/BuildView'
import '../styles/components/RoadmapPage.css'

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

function formatLabel(raw, fallback) {
  const s = String(raw || fallback || '').trim()
  if (!s) return ''
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function RoadmapPage({
  roadmap,
  originalIdea,
  isSavedView = false,
  onBackToHistory,
  progress,
  regeneratingSection = {},
  onRegenerateSection,
  regenerateError,
  onClearRegenerateError,
  onDownloadSrs,
  onDownloadSynopsis,
  onDownloadViva,
  isGeneratingViva = false,
  onDownloadReadme,
  onDownloadPdf,
  onPlanAnother,
  chatMessages = [],
  chatInput = '',
  setChatInput,
  onSendChatMessage,
  isAskingRoadmap = false,
  roadmapChatError = null,
  onClearChatError,
  onApplyRoadmapChange,
  applyingChangeId = null,
  previousAnswers = [],
  chatLog = [],
}) {
  const [activeProjectTab, setActiveProjectTab] = useState('build')

  if (!roadmap) return null

  const data = roadmap.data || roadmap
  const isV2 =
    data.schema_version === 2 ||
    Boolean(data.project_summary) ||
    Boolean(data.implementation_plan)
  const isBeginner = isBeginnerUser(roadmap, previousAnswers, chatLog)

  const summary = data.project_summary || data.summary || roadmap.summary || {}
  const projectTitle =
    summary.title || roadmap.original_idea || originalIdea || 'Project workspace'
  const levelLabel = formatLabel(summary.feasibility, 'Intermediate')
  const weeks = summary.estimated_weeks || data.estimated_weeks || 4
  const durationLabel = `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`
  const typeLabel = formatLabel(
    summary.project_type || summary.category,
    isV2 ? 'Blueprint v2' : 'Blueprint'
  )

  const doneTasks = progress?.workspace?.done_tasks ?? progress?.completedTasksCount ?? 0
  const totalTasks = progress?.workspace?.total_tasks ?? progress?.totalTasksCount ?? 0

  const projectTabs = [
    {
      id: 'build',
      label: 'Build',
      icon: <Icon name="layers" size={15} />,
      badge: totalTasks > 0 ? `${doneTasks}/${totalTasks}` : null,
    },
    {
      id: 'blueprint',
      label: 'Blueprint',
      icon: <Icon name="file" size={15} />,
    },
    {
      id: 'assistant',
      label: 'AI assistant',
      icon: <Icon name="message" size={15} />,
      badge: chatMessages.length > 0 ? chatMessages.length : null,
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: <Icon name="download" size={15} />,
    },
  ]

  return (
    <section className="if-project-page view-fade">
      {isSavedView && (
        <div className="if-project-topbar">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBackToHistory}
            id="btn-back-to-history"
            icon={<Icon name="arrowLeft" size={15} />}
          >
            My projects
          </Button>
          {roadmap.created_at && (
            <span className="if-project-saved-date">
              Saved {formatDate(roadmap.created_at)}
            </span>
          )}
        </div>
      )}

      <header className="if-project-header">
        <div className="if-project-header__left">
          <div className="if-project-header__chips">
            <Chip variant="accent">{levelLabel}</Chip>
            <Chip>{durationLabel}</Chip>
            <Chip>{typeLabel}</Chip>
          </div>
          <h1 className="if-project-header__title" id="workspace-project-title">
            {projectTitle}
          </h1>
        </div>

        <div className="if-project-header__actions">
          <Button
            variant="secondary"
            onClick={() => setActiveProjectTab('documents')}
            icon={<Icon name="download" size={15} />}
          >
            Export
          </Button>
          <Button
            variant="ghost"
            onClick={onPlanAnother}
            icon={<Icon name="plus" size={15} />}
          >
            Plan another
          </Button>
        </div>
      </header>

      <Tabs
        tabs={projectTabs}
        activeTab={activeProjectTab}
        onChange={setActiveProjectTab}
        ariaLabel="Project workspace tabs"
      />

      <ErrorState message={regenerateError} onDismiss={onClearRegenerateError} />

      {activeProjectTab === 'build' && (
        <BuildView
          roadmap={roadmap}
          progress={progress}
          onSwitchToBlueprint={() => setActiveProjectTab('blueprint')}
        />
      )}

      {activeProjectTab === 'blueprint' && (
        <>
          {progress && (
            <ProgressTracker
              completedCount={progress.completedTasksCount}
              totalCount={progress.totalTasksCount}
              percentage={progress.progressPercentage}
            />
          )}

          {isV2 ? (
            <BlueprintViewer
              blueprint={roadmap}
              originalIdea={originalIdea}
              progress={progress}
              regeneratingSection={regeneratingSection}
              onRegenerateSection={onRegenerateSection}
              onDownloadSrs={onDownloadSrs}
              onDownloadSynopsis={onDownloadSynopsis}
              onDownloadViva={onDownloadViva}
              isGeneratingViva={isGeneratingViva}
              onDownloadReadme={onDownloadReadme}
              onDownloadPdf={onDownloadPdf}
              onPlanAnother={onPlanAnother}
            />
          ) : (
            <>
              <RoadmapOverview
                roadmap={roadmap}
                originalIdea={originalIdea}
                headerActions={
                  <DocumentActions
                    onDownloadSrs={onDownloadSrs}
                    onDownloadSynopsis={onDownloadSynopsis}
                    onDownloadViva={onDownloadViva}
                    isGeneratingViva={isGeneratingViva}
                    onDownloadReadme={onDownloadReadme}
                    onDownloadPdf={onDownloadPdf}
                    onPlanAnother={onPlanAnother}
                  />
                }
                onRegenerateStack={() => onRegenerateSection('stack')}
                isRegeneratingStack={Boolean(regeneratingSection.stack)}
              />

              {roadmap.setup_guide && (
                <SetupGuideSection
                  setupGuide={roadmap.setup_guide}
                  onRegenerate={() => onRegenerateSection('setup_guide')}
                  isRegenerating={Boolean(regeneratingSection.setup_guide)}
                />
              )}

              {isBeginner && (
                <BeginnerGuideSection
                  roadmap={roadmap}
                  idea={roadmap.original_idea || originalIdea}
                />
              )}

              {roadmap.suggested_schema && (
                <DatabaseSchemaSection
                  schema={roadmap.suggested_schema}
                  onRegenerate={() => onRegenerateSection('suggested_schema')}
                  isRegenerating={Boolean(regeneratingSection.suggested_schema)}
                />
              )}

              {roadmap.milestones && (
                <MilestonesSection
                  milestones={roadmap.milestones}
                  checkedTasks={progress ? progress.checkedTasks : {}}
                  onToggleTask={progress ? progress.handleToggleTask : () => {}}
                  onRegenerate={() => onRegenerateSection('milestones')}
                  isRegenerating={Boolean(regeneratingSection.milestones)}
                />
              )}
            </>
          )}
        </>
      )}

      {activeProjectTab === 'assistant' && (
        <RoadmapChat
          messages={chatMessages}
          chatInput={chatInput}
          setChatInput={setChatInput}
          onSendMessage={onSendChatMessage}
          isLoading={isAskingRoadmap}
          error={roadmapChatError}
          onClearError={onClearChatError}
          onApplyChange={onApplyRoadmapChange}
          applyingChangeId={applyingChangeId}
        />
      )}

      {activeProjectTab === 'documents' && (
        <div className="card documents-page-card" id="project-documents-panel">
          <div className="card-header">
            <div>
              <span className="card-label">PROJECT DOCUMENTATION &amp; EXPORTS</span>
              <h2 className="card-title">Academic &amp; Developer Deliverables</h2>
            </div>
          </div>
          <p
            className="card-description"
            style={{ marginBottom: 'var(--space-5)', color: 'var(--color-text-muted)' }}
          >
            Export comprehensive SRS specifications, project synopsis reports, exam viva guides,
            developer READMEs, and printable PDF roadmaps.
          </p>
          <DocumentActions
            onDownloadSrs={onDownloadSrs}
            onDownloadSynopsis={onDownloadSynopsis}
            onDownloadViva={onDownloadViva}
            isGeneratingViva={isGeneratingViva}
            onDownloadReadme={onDownloadReadme}
            onDownloadPdf={onDownloadPdf}
            onPlanAnother={onPlanAnother}
          />
        </div>
      )}
    </section>
  )
}

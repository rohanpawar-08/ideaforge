import React from 'react'
import { Button } from '../components/common/Button'
import { Chip } from '../components/common/Chip'
import { Icon } from '../components/common/Icon'
import { BlueprintViewer } from '../components/blueprint/BlueprintViewer'
import { SAMPLE_BLUEPRINT } from '../data/sampleBlueprint'

export function SampleBlueprintPage({ onNavigate, theme, onToggleTheme }) {
  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('/')}
            icon={<Icon name="arrowLeft" size={15} />}
          >
            Back to home
          </Button>
          <Chip>Read-only sample</Chip>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className="if-icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>
          <Button variant="primary" size="sm" onClick={() => onNavigate('/auth', 'signup')}>
            Plan my project
          </Button>
        </div>
      </div>

      <header className="if-page__header">
        <h1 className="if-page__title">Sample Project Blueprint</h1>
        <p className="if-page__subtitle">
          Read-only Execution Blueprint v2 example — no account required.
        </p>
      </header>

      <BlueprintViewer
        blueprint={SAMPLE_BLUEPRINT}
        originalIdea={SAMPLE_BLUEPRINT.original_idea}
        onDownloadPdf={() => onNavigate('/auth', 'signup')}
        onDownloadReadme={() => onNavigate('/auth', 'signup')}
        onSwitchToDocuments={() => onNavigate('/auth', 'signup')}
      />
    </div>
  )
}

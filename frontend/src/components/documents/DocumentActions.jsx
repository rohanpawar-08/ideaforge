import React from 'react'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { Icon } from '../common/Icon'
import '../../styles/components/DocumentActions.css'

export function DocumentActions({
  onDownloadSrs,
  onDownloadSynopsis,
  onDownloadViva,
  isGeneratingViva = false,
  onDownloadReadme,
  onDownloadPdf,
}) {
  const docs = [
    {
      id: 'btn-download-pdf',
      title: 'PDF',
      desc: 'Printable project blueprint and implementation summary.',
      icon: 'download',
      actionLabel: 'Download',
      onClick: onDownloadPdf,
    },
    {
      id: 'btn-generate-readme',
      title: 'README',
      desc: 'Formatted README.md ready for your repository root.',
      icon: 'file',
      actionLabel: 'Download',
      onClick: onDownloadReadme,
    },
    {
      id: 'btn-doc-srs',
      title: 'SRS',
      desc: 'Academic IEEE-style Software Requirements Specification.',
      icon: 'book',
      actionLabel: 'Download',
      onClick: onDownloadSrs,
    },
    {
      id: 'btn-doc-synopsis',
      title: 'Synopsis',
      desc: 'Concise one-page executive project synopsis.',
      icon: 'layers',
      actionLabel: 'Download',
      onClick: onDownloadSynopsis,
    },
    {
      id: 'btn-doc-viva',
      title: 'Viva questions',
      desc: '10 to 15 interview and defense Q&As with model answers.',
      icon: 'help',
      actionLabel: isGeneratingViva ? 'Generating...' : 'Generate',
      loading: isGeneratingViva,
      disabled: isGeneratingViva,
      onClick: onDownloadViva,
    },
  ]

  return (
    <div className="if-docs-grid" id="project-documents-panel">
      {docs.map((doc) => (
        <Card key={doc.id} className="if-doc-card">
          <div className="if-doc-card__top">
            <div className="if-doc-card__icon" aria-hidden="true">
              <Icon name={doc.icon} size={18} />
            </div>
            <h3 className="if-doc-card__title">{doc.title}</h3>
            <p className="if-doc-card__desc">{doc.desc}</p>
          </div>
          <Button
            variant="secondary"
            id={doc.id}
            loading={Boolean(doc.loading)}
            disabled={Boolean(doc.disabled)}
            onClick={doc.onClick}
            icon={!doc.loading ? <Icon name={doc.icon} size={14} /> : null}
          >
            {doc.actionLabel}
          </Button>
        </Card>
      ))}
    </div>
  )
}

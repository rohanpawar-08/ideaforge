import React from 'react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Chip } from '../components/common/Chip'
import { Icon } from '../components/common/Icon'

export function LegalPage({ type = 'terms', onNavigate }) {
  const isPrivacy = type === 'privacy'

  return (
    <div
      style={{
        maxWidth: '780px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('/')}
          icon={<Icon name="arrowLeft" size={15} />}
        >
          Back to home
        </Button>
        <Chip>Draft</Chip>
      </div>

      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span className="if-label-eyebrow">Legal (Draft)</span>
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '32px', fontWeight: 700 }}>
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>

          {isPrivacy ? (
            <>
              <p style={{ color: 'var(--mu)', lineHeight: 1.65 }}>
                This Privacy Policy is a draft for IdeaForge.
              </p>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>1. Data we collect</h2>
              <p style={{ color: 'var(--tx)', lineHeight: 1.65 }}>
                We store your account email, hashed password, saved project blueprints, task
                progress, and developer notes so you can return to your workspace across sessions.
              </p>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>2. Third-party AI processing</h2>
              <p style={{ color: 'var(--tx)', lineHeight: 1.65 }}>
                Idea text and follow-up questions you submit are processed by a third-party AI
                provider (Groq) to generate blueprints, comparisons, and assistant responses. Do not
                submit secrets, API keys, or confidential credentials in your idea prompts.
              </p>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>3. Export and deletion</h2>
              <p style={{ color: 'var(--tx)', lineHeight: 1.65 }}>
                You can export your account data as JSON or permanently delete your account and all
                associated projects at any time from the Account page.
              </p>
            </>
          ) : (
            <>
              <p style={{ color: 'var(--mu)', lineHeight: 1.65 }}>
                These Terms of Service are a draft for IdeaForge.
              </p>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>1. Service scope</h2>
              <p style={{ color: 'var(--tx)', lineHeight: 1.65 }}>
                IdeaForge plans, explains, validates and tracks a software project from idea to
                launch. Generated blueprints are provided as architectural guidance and should be
                reviewed before production use.
              </p>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>2. Acceptable use</h2>
              <p style={{ color: 'var(--tx)', lineHeight: 1.65 }}>
                You are responsible for the content you submit and for respecting daily AI usage
                limits. Automated abuse or attempts to bypass quotas may result in account
                suspension.
              </p>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>3. Your content</h2>
              <p style={{ color: 'var(--tx)', lineHeight: 1.65 }}>
                You retain ownership of the project ideas and blueprints you create in IdeaForge.
              </p>
            </>
          )}
        </div>
      </Card>
    </div>
  )
}

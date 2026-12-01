import React from 'react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Chip } from '../components/common/Chip'
import { CodeBlock } from '../components/common/CodeBlock'
import { Icon } from '../components/common/Icon'
import { ProgressBar } from '../components/common/ProgressBar'
import { StatusChip } from '../components/common/StatusChip'
import '../styles/components/LandingPage.css'

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Describe your idea',
    desc: 'Write what you want to build in plain language. Answer 0 to 2 quick scoping questions only when needed.',
  },
  {
    step: '02',
    title: 'Review the blueprint',
    desc: 'Get a 20-section Execution Blueprint v2 covering stack, database tables, API endpoints, folder tree, and testing.',
  },
  {
    step: '03',
    title: 'Build one task at a time',
    desc: 'Track phases and tasks in the Build workspace with test steps, done criteria, and developer notes.',
  },
]

const WHAT_YOU_GET = [
  { title: 'Requirements and roles', desc: 'Functional specs, non-functional goals, and user permissions.' },
  { title: 'Features and screens', desc: 'MVP scope, post-MVP ideas, user flows, and UI screen breakdown.' },
  { title: 'Stack and architecture', desc: 'Recommended technologies, system components, and request data flow.' },
  { title: 'Database and API design', desc: 'Normalized tables, columns, and REST endpoint contracts.' },
  { title: 'Setup and folder structure', desc: 'Repository tree, prerequisites, and ready-to-copy setup commands.' },
  { title: 'Implementation plan', desc: 'Phased tasks with target files, test steps, and done criteria.' },
  { title: 'Testing and security', desc: 'Manual, unit, integration, and security checks before launch.' },
  { title: 'Deployment and exports', desc: 'Hosting plan plus PDF, README, SRS, Synopsis, and Viva exports.' },
]

const SAMPLE_TREE = `subtrack/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/api.js
│   └── package.json
└── backend/
    ├── main.py
    ├── models.py
    └── schemas.py`

export function LandingPage({ onNavigate, theme, onToggleTheme }) {
  return (
    <div className="if-landing view-fade">
      {/* 1. Nav */}
      <header className="if-land-nav">
        <button
          type="button"
          className="if-brand"
          onClick={() => onNavigate('/')}
          aria-label="IdeaForge home"
        >
          <span className="if-brand__mark" aria-hidden="true">
            <Icon name="anvil" size={16} />
          </span>
          <span className="if-brand__name">IdeaForge</span>
        </button>

        <nav className="if-land-nav__links" aria-label="Landing navigation">
          <a href="#how-it-works" className="if-land-nav__link">
            How it works
          </a>
          <a href="#what-you-get" className="if-land-nav__link">
            What you get
          </a>
          <button
            type="button"
            className="if-land-nav__link"
            onClick={() => onNavigate('/sample')}
          >
            Sample
          </button>
          <a href="#faq" className="if-land-nav__link">
            FAQ
          </a>
        </nav>

        <div className="if-land-nav__actions">
          <button
            type="button"
            className="if-icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('/auth', 'login')}>
            Log in
          </Button>
          <Button variant="primary" size="sm" onClick={() => onNavigate('/auth', 'signup')}>
            Get started free
          </Button>
        </div>
      </header>

      {/* 2. Hero */}
      <section className="if-hero">
        <Chip variant="accent">Built for students, freelancers and first-time founders</Chip>
        <h1 className="if-hero__h1">
          From idea to <span className="if-hero__accent">build-ready</span> project.
        </h1>
        <p className="if-hero__sub">
          IdeaForge plans, explains, validates and tracks a software project from idea to launch.
          Coding tools write the code.
        </p>
        <div className="if-hero__ctas">
          <Button
            variant="primary"
            size="lg"
            onClick={() => onNavigate('/auth', 'signup')}
            icon={<Icon name="arrowRight" size={16} />}
          >
            Plan my project
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => onNavigate('/sample')}
            icon={<Icon name="file" size={16} />}
          >
            See a sample blueprint
          </Button>
        </div>
        <p className="if-hero__note">Free to start. No credit card.</p>
      </section>

      {/* 3. Product preview card */}
      <section aria-label="Build workspace preview">
        <div className="if-preview-frame">
          <div className="if-preview-frame__bar" aria-hidden="true">
            <span className="if-preview-dot" />
            <span className="if-preview-dot" />
            <span className="if-preview-dot" />
            <span className="if-preview-url">ideaforge / build-workspace</span>
          </div>
          <div className="if-preview-body">
            <Card>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span className="if-label-eyebrow">Progress</span>
                <div
                  style={{
                    fontFamily: 'var(--font-head)',
                    fontSize: '38px',
                    fontWeight: 700,
                    lineHeight: 1,
                  }}
                >
                  50%
                </div>
                <ProgressBar value={50} max={100} label="Sample workspace progress" />
                <p style={{ fontSize: '13px', color: 'var(--mu)' }}>
                  4 of 8 tasks done - 1 in progress
                </p>
              </div>
            </Card>

            <Card>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span className="if-label-eyebrow">Up next · Phase 3</span>
                  <StatusChip status="in_progress" />
                </div>
                <strong style={{ fontFamily: 'var(--font-head)', fontSize: '18px' }}>
                  Add daily renewal reminder query
                </strong>
                <p style={{ fontSize: '14px', color: 'var(--mu)' }}>
                  Select subscriptions renewing in 3 days and mark alerts sent to prevent duplicates.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  <Chip variant="mono">backend/main.py</Chip>
                  <Chip variant="mono">backend/models.py</Chip>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. How it works */}
      <section className="if-land-sec" id="how-it-works">
        <h2 className="if-land-sec__h2">How it works</h2>
        <div className="if-grid-3">
          {HOW_IT_WORKS.map((item) => (
            <Card key={item.step} className="if-land-card">
              <Chip variant="mono">{item.step}</Chip>
              <h3 className="if-land-card__title">{item.title}</h3>
              <p className="if-land-card__desc">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. What you get */}
      <section className="if-land-sec" id="what-you-get">
        <h2 className="if-land-sec__h2">What you get</h2>
        <div className="if-grid-4">
          {WHAT_YOU_GET.map((item) => (
            <Card key={item.title} className="if-land-card">
              <h3 className="if-land-card__title">{item.title}</h3>
              <p className="if-land-card__desc">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 6. Sample blueprint teaser */}
      <section className="if-land-sec">
        <Card>
          <div className="if-teaser-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'flex-start' }}>
              <Chip>Sample blueprint</Chip>
              <h2 className="if-land-sec__h2">Inspect a full blueprint before signing up</h2>
              <p className="if-land-card__desc">
                Browse a complete 20-section blueprint for a subscription renewal tracker, including
                database tables, REST endpoints, folder structure, and phased tasks.
              </p>
              <Button
                variant="secondary"
                onClick={() => onNavigate('/sample')}
                icon={<Icon name="arrowRight" size={15} />}
              >
                Open sample blueprint
              </Button>
            </div>
            <CodeBlock title="subtrack / folder structure" code={SAMPLE_TREE} />
          </div>
        </Card>
      </section>

      {/* 7. Works with your coding tools */}
      <section className="if-land-sec">
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-start' }}>
            <Chip variant="accent">Planned</Chip>
            <h2 className="if-land-sec__h2">Works with your coding tools</h2>
            <p className="if-land-card__desc" style={{ maxWidth: '640px' }}>
              Direct task prompt handoff and repository export helpers for your editor are planned.
              Today, you can copy setup commands, folder trees, and README/SRS deliverables from any
              blueprint.
            </p>
          </div>
        </Card>
      </section>

      {/* 8. FAQ */}
      <section className="if-land-sec" id="faq">
        <h2 className="if-land-sec__h2">Frequently asked questions</h2>
        <div className="if-faq-list">
          <Card className="if-land-card">
            <h3 className="if-land-card__title">Is it free?</h3>
            <p className="if-land-card__desc">
              Yes. You can create an account for free with daily AI quotas for blueprint generation,
              idea comparisons, and assistant follow-ups. No credit card is required.
            </p>
          </Card>
          <Card className="if-land-card">
            <h3 className="if-land-card__title">Does IdeaForge write my code?</h3>
            <p className="if-land-card__desc">
              No. IdeaForge plans, explains, validates and tracks a software project from idea to
              launch. Coding tools write the code.
            </p>
          </Card>
          <Card className="if-land-card">
            <h3 className="if-land-card__title">What happens to my idea?</h3>
            <p className="if-land-card__desc">
              Your idea text is sent to a third-party AI provider (Groq) to generate your blueprint
              and assistant replies. Saved projects stay in your account, and you can export or
              permanently delete all your data at any time from Account settings.
            </p>
          </Card>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section>
        <Card className="if-cta-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <h2 className="if-land-sec__h2">From idea to build-ready project.</h2>
            <p className="if-land-card__desc">
              Start planning your next build in minutes.
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() => onNavigate('/auth', 'signup')}
            icon={<Icon name="arrowRight" size={16} />}
          >
            Get started free
          </Button>
        </Card>
      </section>

      {/* 10. Footer */}
      <footer className="if-land-footer">
        <span>IdeaForge</span>
        <div className="if-land-footer__links">
          <button
            type="button"
            className="if-land-nav__link"
            onClick={() => onNavigate('/terms')}
          >
            Terms
          </button>
          <button
            type="button"
            className="if-land-nav__link"
            onClick={() => onNavigate('/privacy')}
          >
            Privacy
          </button>
          <a href="mailto:support@ideaforge.dev" className="if-land-nav__link">
            Contact
          </a>
        </div>
      </footer>
    </div>
  )
}

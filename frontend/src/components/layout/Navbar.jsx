import React, { useState } from 'react'
import { Icon } from '../common/Icon'
import { ProgressBar } from '../common/ProgressBar'
import '../../styles/components/AppShell.css'

function UsageCard({ aiUsage }) {
  const planUsed = aiUsage?.usage?.plan?.used ?? 0
  const planLimit = aiUsage?.usage?.plan?.limit ?? 10
  const chatUsed = aiUsage?.usage?.chat?.used ?? 0
  const chatLimit = aiUsage?.usage?.chat?.limit ?? 50

  return (
    <div className="if-usage-card" aria-label="Today's AI usage">
      <div className="if-usage-card__title">Today</div>
      <div className="if-usage-card__row">
        <div className="if-usage-card__meta">
          <span>Blueprints</span>
          <span className="if-usage-card__count">
            {planUsed}/{planLimit}
          </span>
        </div>
        <ProgressBar value={planUsed} max={planLimit} label="Blueprints used today" />
      </div>
      <div className="if-usage-card__row">
        <div className="if-usage-card__meta">
          <span>AI chat</span>
          <span className="if-usage-card__count">
            {chatUsed}/{chatLimit}
          </span>
        </div>
        <ProgressBar value={chatUsed} max={chatLimit} label="AI chat messages used today" />
      </div>
    </div>
  )
}

export function Navbar({
  token,
  currentUserEmail,
  theme,
  onToggleTheme,
  view,
  generatorMode,
  aiUsage,
  onOpenHistory,
  onOpenCompare,
  onOpenAccount,
  onReset,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (!token) {
    return null
  }

  const isNewIdeaActive = view === 'generator' && generatorMode !== 'compare'
  const isCompareActive = view === 'generator' && generatorMode === 'compare'
  const isProjectsActive = view === 'history' || view === 'saved_roadmap'
  const isAccountActive = view === 'account'

  const handleNavClick = (fn) => {
    setMobileMenuOpen(false)
    fn?.()
  }

  const navItems = (
    <nav className="if-nav" aria-label="Main navigation">
      <button
        type="button"
        id="btn-new-idea"
        className={`if-nav__item ${isNewIdeaActive ? 'if-nav__item--active' : ''}`}
        aria-current={isNewIdeaActive ? 'page' : undefined}
        onClick={() => handleNavClick(onReset)}
      >
        <Icon name="plus" size={16} />
        <span>New idea</span>
      </button>
      <button
        type="button"
        id="btn-history"
        className={`if-nav__item ${isProjectsActive ? 'if-nav__item--active' : ''}`}
        aria-current={isProjectsActive ? 'page' : undefined}
        onClick={() => handleNavClick(onOpenHistory)}
      >
        <Icon name="folder" size={16} />
        <span>My projects</span>
      </button>
      <button
        type="button"
        id="btn-compare-nav"
        className={`if-nav__item ${isCompareActive ? 'if-nav__item--active' : ''}`}
        aria-current={isCompareActive ? 'page' : undefined}
        onClick={() => handleNavClick(onOpenCompare)}
      >
        <Icon name="scale" size={16} />
        <span>Compare ideas</span>
      </button>
      <button
        type="button"
        id="btn-account"
        className={`if-nav__item ${isAccountActive ? 'if-nav__item--active' : ''}`}
        aria-current={isAccountActive ? 'page' : undefined}
        onClick={() => handleNavClick(onOpenAccount)}
      >
        <Icon name="user" size={16} />
        <span>Account</span>
      </button>
    </nav>
  )

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="if-sidebar" aria-label="Sidebar">
        <div className="if-sidebar__top">
          <button
            type="button"
            className="if-brand"
            onClick={() => handleNavClick(onReset)}
            aria-label="IdeaForge home"
          >
            <span className="if-brand__mark" aria-hidden="true">
              <Icon name="anvil" size={16} />
            </span>
            <span className="if-brand__name">IdeaForge</span>
          </button>
          {navItems}
        </div>

        <div className="if-sidebar__bottom">
          <UsageCard aiUsage={aiUsage} />

          {currentUserEmail && (
            <button
              type="button"
              className="if-sidebar__user"
              onClick={() => handleNavClick(onOpenAccount)}
              title={`Signed in as ${currentUserEmail}`}
            >
              <Icon name="user" size={14} />
              <span className="if-sidebar__email">{currentUserEmail}</span>
            </button>
          )}

          <div className="if-sidebar__controls">
            <button
              type="button"
              className="if-icon-btn btn-theme-toggle"
              onClick={onToggleTheme}
              id="btn-theme-toggle"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
            </button>
            <button
              type="button"
              className="if-logout-btn"
              onClick={() => handleNavClick(onLogout)}
              id="btn-logout"
            >
              <Icon name="logout" size={15} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar (< 900px) */}
      <header className="if-topbar">
        <button
          type="button"
          className="if-brand"
          onClick={() => handleNavClick(onReset)}
          aria-label="IdeaForge home"
        >
          <span className="if-brand__mark" aria-hidden="true">
            <Icon name="anvil" size={16} />
          </span>
          <span className="if-brand__name">IdeaForge</span>
        </button>

        <div className="if-topbar__actions">
          <button
            type="button"
            className="if-icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>
          <button
            type="button"
            className="if-icon-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            <Icon name={mobileMenuOpen ? 'x' : 'menu'} size={18} />
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="if-mobile-drawer">
          {navItems}
          <UsageCard aiUsage={aiUsage} />
          {currentUserEmail && (
            <button
              type="button"
              className="if-sidebar__user"
              onClick={() => handleNavClick(onOpenAccount)}
            >
              <Icon name="user" size={14} />
              <span className="if-sidebar__email">{currentUserEmail}</span>
            </button>
          )}
          <button
            type="button"
            className="if-logout-btn"
            onClick={() => handleNavClick(onLogout)}
          >
            <Icon name="logout" size={15} />
            <span>Log out</span>
          </button>
        </div>
      )}
    </>
  )
}

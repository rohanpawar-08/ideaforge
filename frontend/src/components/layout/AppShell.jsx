import React from 'react'
import { Navbar } from './Navbar'
import '../../styles/components/AppShell.css'

export function AppShell({
  navbarProps,
  children,
  currentView,
}) {
  const isAuthenticated = Boolean(navbarProps?.token)

  return (
    <div className={`if-shell ${!isAuthenticated ? 'if-shell--public' : ''}`}>
      <a href="#main-content" className="if-skip-link">
        Skip to main content
      </a>
      <Navbar {...navbarProps} />
      <main
        id="main-content"
        className={`if-main ${!isAuthenticated ? 'if-main--public' : ''}`}
        key={currentView}
        tabIndex={-1}
      >
        <div className="if-main__inner">{children}</div>
      </main>
    </div>
  )
}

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
      <Navbar {...navbarProps} />
      <main
        className={`if-main ${!isAuthenticated ? 'if-main--public' : ''}`}
        key={currentView}
      >
        <div className="if-main__inner">{children}</div>
      </main>
    </div>
  )
}

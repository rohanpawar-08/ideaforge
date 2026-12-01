import React, { useState, useEffect } from 'react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { ErrorState } from '../components/common/ErrorState'
import { Field } from '../components/common/Field'
import { Icon } from '../components/common/Icon'
import '../styles/components/AuthPage.css'

export function AuthPage({
  authMode,
  setAuthMode,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authLoading,
  authError,
  setAuthError,
  onSubmit,
  onNavigate,
  theme,
  onToggleTheme,
}) {
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [flowLoading, setFlowLoading] = useState(false)
  const [flowSuccessMessage, setFlowSuccessMessage] = useState('')
  const [flowErrorMessage, setFlowErrorMessage] = useState('')

  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search)
      const tokenFromUrl = urlParams.get('reset_token')
      if (tokenFromUrl) {
        setResetToken(tokenFromUrl)
        setAuthMode('reset')
        setAuthError(null)
      }
    } catch (e) {
      console.warn('Could not read reset_token from URL:', e)
    }
  }, [setAuthMode, setAuthError])

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault()
    const email = authEmail.trim()
    if (!email) {
      setFlowErrorMessage('Please enter your email address.')
      return
    }
    const { forgotPassword } = await import('../services/api')
    setFlowLoading(true)
    setFlowErrorMessage('')
    setFlowSuccessMessage('')
    try {
      const res = await forgotPassword(email)
      setFlowSuccessMessage(
        res.message || 'If an account exists for that email, reset instructions have been sent.'
      )
    } catch (err) {
      setFlowErrorMessage(err.message || 'Unable to request password reset. Please try again.')
    } finally {
      setFlowLoading(false)
    }
  }

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault()
    const token = resetToken.trim()
    if (!token) {
      setFlowErrorMessage('Reset token is missing or invalid. Please check your reset link.')
      return
    }
    if (newPassword.length < 8) {
      setFlowErrorMessage('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setFlowErrorMessage('Passwords do not match.')
      return
    }
    const { resetPassword } = await import('../services/api')
    setFlowLoading(true)
    setFlowErrorMessage('')
    setFlowSuccessMessage('')
    try {
      const res = await resetPassword(token, newPassword)
      setFlowSuccessMessage(
        res.message || 'Password has been reset. You can now log in.'
      )
      try {
        window.history.replaceState({}, '', window.location.pathname)
      } catch {
        // ignore
      }
    } catch (err) {
      setFlowErrorMessage(err.message || 'Invalid or expired reset token.')
    } finally {
      setFlowLoading(false)
    }
  }

  const switchToLogin = () => {
    setAuthMode('login')
    setAuthError(null)
    setFlowErrorMessage('')
    setFlowSuccessMessage('')
    setNewPassword('')
    setConfirmPassword('')
  }

  const switchToSignup = () => {
    setAuthMode('signup')
    setAuthError(null)
    setFlowErrorMessage('')
    setFlowSuccessMessage('')
  }

  const switchToForgot = () => {
    setAuthMode('forgot')
    setAuthError(null)
    setFlowErrorMessage('')
    setFlowSuccessMessage('')
  }

  return (
    <div className="if-auth-wrap view-fade">
      <div className="if-auth-topbar">
        <button
          type="button"
          className="if-brand"
          onClick={() => onNavigate?.('/')}
          aria-label="Back to IdeaForge home"
        >
          <span className="if-brand__mark" aria-hidden="true">
            <Icon name="anvil" size={16} />
          </span>
          <span className="if-brand__name">IdeaForge</span>
        </button>

        {onToggleTheme && (
          <button
            type="button"
            className="if-icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>
        )}
      </div>

      <div className="if-auth-grid">
        {/* Left Column: Value Points */}
        <div className="if-auth-value">
          <h1 className="if-auth-value__h1">From idea to build-ready project.</h1>
          <p className="if-auth-value__sub">
            IdeaForge plans, explains, validates and tracks a software project from idea to launch.
            Coding tools write the code.
          </p>
          <ul className="if-auth-points">
            <li className="if-auth-point">
              <Icon name="check" size={16} className="if-auth-point__icon" />
              <span>20-section Execution Blueprint v2 tailored to your project idea.</span>
            </li>
            <li className="if-auth-point">
              <Icon name="check" size={16} className="if-auth-point__icon" />
              <span>Task-by-task build plan with test steps and done criteria.</span>
            </li>
            <li className="if-auth-point">
              <Icon name="check" size={16} className="if-auth-point__icon" />
              <span>Export PDF, README, SRS, Synopsis, and Viva questions anytime.</span>
            </li>
          </ul>
        </div>

        {/* Right Column: Auth Card */}
        <Card className="if-auth-card">
          {authMode === 'forgot' ? (
            <>
              <div>
                <h2 className="if-auth-card__title">Reset password</h2>
                <p className="if-auth-card__desc">
                  Enter your email and we will send reset instructions.
                </p>
              </div>
              <ErrorState message={flowErrorMessage} />
              {flowSuccessMessage ? (
                <div className="if-auth-success" role="status">
                  <Icon name="check" size={16} />
                  <span>{flowSuccessMessage}</span>
                </div>
              ) : (
                <form className="if-auth-form" onSubmit={handleForgotPasswordSubmit}>
                  <Field
                    id="forgot-email"
                    type="email"
                    label="Email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                  <Button type="submit" variant="primary" loading={flowLoading}>
                    {flowLoading ? 'Sending...' : 'Send reset link'}
                  </Button>
                </form>
              )}
              <div className="if-auth-links">
                <button type="button" className="if-auth-link-btn" onClick={switchToLogin}>
                  Back to log in
                </button>
              </div>
            </>
          ) : authMode === 'reset' ? (
            <>
              <div>
                <h2 className="if-auth-card__title">Choose a new password</h2>
                <p className="if-auth-card__desc">
                  Your new password must be at least 8 characters.
                </p>
              </div>
              <ErrorState message={flowErrorMessage} />
              {flowSuccessMessage ? (
                <div className="if-auth-success" role="status">
                  <Icon name="check" size={16} />
                  <span>{flowSuccessMessage}</span>
                </div>
              ) : (
                <form className="if-auth-form" onSubmit={handleResetPasswordSubmit}>
                  <Field
                    id="reset-new-password"
                    type="password"
                    label="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    hint="At least 8 characters."
                    autoComplete="new-password"
                    required
                  />
                  <Field
                    id="reset-confirm-password"
                    type="password"
                    label="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    required
                  />
                  <Button type="submit" variant="primary" loading={flowLoading}>
                    {flowLoading ? 'Resetting...' : 'Reset password'}
                  </Button>
                </form>
              )}
              <div className="if-auth-links">
                <button type="button" className="if-auth-link-btn" onClick={switchToLogin}>
                  Back to log in
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="if-auth-card__title">
                  {authMode === 'signup' ? 'Create your account' : 'Welcome back'}
                </h2>
                <p className="if-auth-card__desc">
                  {authMode === 'signup'
                    ? 'Start with a task-by-task build plan for your next project.'
                    : 'Log in to open your saved projects and blueprints.'}
                </p>
              </div>

              <ErrorState message={authError} />

              <form className="if-auth-form" onSubmit={onSubmit}>
                <Field
                  id="auth-email"
                  type="email"
                  label="Email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />

                <Field
                  id="auth-password"
                  type="password"
                  label="Password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder={
                    authMode === 'signup' ? 'At least 6 characters' : 'Enter your password'
                  }
                  hint={
                    authMode === 'signup'
                      ? 'At least 6 characters (8+ required when resetting or changing password).'
                      : ''
                  }
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  required
                />

                <Button
                  type="submit"
                  variant="primary"
                  loading={authLoading}
                  id="btn-auth-submit"
                >
                  {authLoading
                    ? authMode === 'signup'
                      ? 'Creating account...'
                      : 'Logging in...'
                    : authMode === 'signup'
                    ? 'Create account'
                    : 'Log in'}
                </Button>
              </form>

              <div className="if-auth-links">
                {authMode === 'login' ? (
                  <>
                    <div>
                      Don&apos;t have an account?{' '}
                      <button
                        type="button"
                        className="if-auth-link-btn"
                        onClick={switchToSignup}
                        id="btn-switch-signup"
                      >
                        Sign up
                      </button>
                    </div>
                    <div>
                      <button
                        type="button"
                        className="if-auth-link-btn"
                        onClick={switchToForgot}
                        id="btn-switch-forgot"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </>
                ) : (
                  <div>
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="if-auth-link-btn"
                      onClick={switchToLogin}
                      id="btn-switch-login"
                    >
                      Log in
                    </button>
                  </div>
                )}

                <p className="if-auth-legal">
                  By continuing, you agree to our{' '}
                  <button
                    type="button"
                    className="if-auth-link-btn"
                    onClick={() => onNavigate?.('/terms')}
                  >
                    Terms
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    className="if-auth-link-btn"
                    onClick={() => onNavigate?.('/privacy')}
                  >
                    Privacy
                  </button>
                  .
                </p>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}

import React, { useState, useEffect } from 'react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Chip } from '../components/common/Chip'
import { ErrorState } from '../components/common/ErrorState'
import { Field } from '../components/common/Field'
import { Icon } from '../components/common/Icon'
import { ProgressBar } from '../components/common/ProgressBar'
import {
  getAccount,
  changePassword,
  exportAccountData,
  deleteAccount,
  getAIUsage,
} from '../services/api'
import '../styles/components/AccountPage.css'

export function AccountPage({ token, currentUserEmail, onBack, onLogout }) {
  const [account, setAccount] = useState(null)
  const [aiUsage, setAiUsage] = useState(null)
  const [isLoadingAccount, setIsLoadingAccount] = useState(true)
  const [accountError, setAccountError] = useState(null)

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [changePasswordSuccess, setChangePasswordSuccess] = useState('')
  const [changePasswordError, setChangePasswordError] = useState('')

  // Export Data State
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState('')
  const [exportError, setExportError] = useState('')

  // Delete Account State
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let isMounted = true
    const loadAccount = async () => {
      setIsLoadingAccount(true)
      setAccountError(null)
      try {
        const [accData, usageData] = await Promise.all([
          getAccount(token, onLogout),
          getAIUsage(token, onLogout).catch(() => null),
        ])
        if (isMounted) {
          setAccount(accData)
          if (usageData) setAiUsage(usageData)
        }
      } catch (err) {
        if (isMounted) {
          setAccountError(err.message || 'Failed to load account profile.')
        }
      } finally {
        if (isMounted) setIsLoadingAccount(false)
      }
    }
    loadAccount()
    return () => {
      isMounted = false
    }
  }, [token, onLogout])

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setChangePasswordSuccess('')
    setChangePasswordError('')

    if (!currentPassword) {
      setChangePasswordError('Please enter your current password.')
      return
    }
    if (newPassword.length < 8) {
      setChangePasswordError('New password must be at least 8 characters.')
      return
    }
    if (newPassword === currentPassword) {
      setChangePasswordError('New password cannot be the same as your current password.')
      return
    }
    if (newPassword !== confirmPassword) {
      setChangePasswordError('New passwords do not match.')
      return
    }

    setIsChangingPassword(true)
    try {
      const res = await changePassword(currentPassword, newPassword, token, onLogout)
      setChangePasswordSuccess(res.message || 'Password changed successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setChangePasswordError(err.message || 'Failed to change password.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleExportData = async () => {
    setExportError('')
    setExportSuccess('')
    setIsExporting(true)
    try {
      const data = await exportAccountData(token, onLogout)
      const jsonStr = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const dateStr = new Date().toISOString().slice(0, 10)
      const filename = `ideaforge-export-${dateStr}.json`

      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      setExportSuccess(`Exported data as ${filename}`)
    } catch (err) {
      setExportError(err.message || 'Failed to export account data.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleDeleteAccount = async (e) => {
    e.preventDefault()
    setDeleteError('')

    if (!deletePassword) {
      setDeleteError('Please enter your current password to confirm deletion.')
      return
    }
    if (deleteConfirmText.trim() !== 'DELETE') {
      setDeleteError('Please type DELETE in all caps to confirm account deletion.')
      return
    }

    setIsDeleting(true)
    try {
      await deleteAccount(deletePassword, token, onLogout)
      onLogout()
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete account.')
      setIsDeleting(false)
    }
  }

  const formatCreationDate = (dateStr) => {
    if (!dateStr) return 'Unavailable'
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  const usageItems = [
    { key: 'plan', label: 'Blueprints', data: aiUsage?.usage?.plan },
    { key: 'compare', label: 'Compare', data: aiUsage?.usage?.compare },
    { key: 'chat', label: 'AI chat', data: aiUsage?.usage?.chat },
    aiUsage?.usage?.regenerate
      ? { key: 'regenerate', label: 'Regeneration', data: aiUsage.usage.regenerate }
      : null,
  ].filter(Boolean)

  return (
    <section className="if-page view-fade">
      <div className="if-projects-header">
        <div className="if-page__header">
          <h1 className="if-page__title">Account</h1>
          <p className="if-page__subtitle">
            Manage your profile, daily AI usage, password, data export, and account deletion.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          id="btn-back-to-generator"
          icon={<Icon name="arrowLeft" size={15} />}
        >
          Back to generator
        </Button>
      </div>

      <ErrorState message={accountError} />

      <div className="if-account-grid">
        {/* 1. Profile Information */}
        <Card className="if-account-card" aria-labelledby="section-profile-info">
          <div className="if-account-card__header">
            <h2 id="section-profile-info" className="if-account-card__title">
              Profile
            </h2>
            <p className="if-account-card__subtitle">Your IdeaForge account details</p>
          </div>

          <div className="if-account-rows">
            <div className="if-account-row">
              <span className="if-account-row__label">Email</span>
              <span className="if-account-row__value" id="account-email-value">
                {account?.email || currentUserEmail || 'Loading...'}
              </span>
            </div>
            <div className="if-account-row">
              <span className="if-account-row__label">Created</span>
              <span className="if-account-row__value" id="account-created-value">
                {isLoadingAccount ? 'Loading...' : formatCreationDate(account?.created_at)}
              </span>
            </div>
            <div className="if-account-row">
              <span className="if-account-row__label">Status</span>
              <Chip variant="success">
                <Icon name="check" size={12} />
                <span>Active</span>
              </Chip>
            </div>
          </div>
        </Card>

        {/* 2. AI Usage */}
        <Card className="if-account-card" aria-labelledby="section-ai-usage">
          <div className="if-account-card__header">
            <h2 id="section-ai-usage" className="if-account-card__title">
              AI usage today
            </h2>
            <p className="if-account-card__subtitle">Daily quota resets at 00:00 UTC</p>
          </div>

          <div className="if-account-usage-list">
            {usageItems.map((item) => {
              const used = item.data?.used ?? 0
              const limit = item.data?.limit ?? 10
              return (
                <div key={item.key} id={`ai-usage-${item.key}`}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      marginBottom: '6px',
                    }}
                  >
                    <span>{item.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--mu)' }}>
                      {item.data ? `${used} / ${limit}` : '—'}
                    </span>
                  </div>
                  <ProgressBar value={used} max={limit} label={`${item.label} usage`} />
                </div>
              )
            })}
          </div>
        </Card>

        {/* 3. Change Password */}
        <Card className="if-account-card" aria-labelledby="section-change-password">
          <div className="if-account-card__header">
            <h2 id="section-change-password" className="if-account-card__title">
              Change password
            </h2>
            <p className="if-account-card__subtitle">
              New password must be at least 8 characters.
            </p>
          </div>

          {changePasswordSuccess && (
            <div className="if-account-success" role="status">
              <Icon name="check" size={15} />
              <span>{changePasswordSuccess}</span>
            </div>
          )}

          <ErrorState message={changePasswordError} />

          <form onSubmit={handleChangePassword} className="if-account-form" noValidate>
            <Field
              id="input-current-password"
              type="password"
              label="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
              required
              disabled={isChangingPassword}
            />

            <Field
              id="input-new-password"
              type="password"
              label="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              hint="At least 8 characters."
              autoComplete="new-password"
              required
              disabled={isChangingPassword}
            />

            <Field
              id="input-confirm-password"
              type="password"
              label="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              autoComplete="new-password"
              required
              disabled={isChangingPassword}
            />

            <Button
              type="submit"
              id="btn-update-password"
              variant="primary"
              loading={isChangingPassword}
              disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}
            >
              {isChangingPassword ? 'Updating password...' : 'Update password'}
            </Button>
          </form>
        </Card>

        {/* 4. Export Data */}
        <Card className="if-account-card" aria-labelledby="section-export-data">
          <div className="if-account-card__header">
            <h2 id="section-export-data" className="if-account-card__title">
              Export data
            </h2>
            <p className="if-account-card__subtitle">
              Download your profile, projects, and blueprints as JSON.
            </p>
          </div>

          <p style={{ fontSize: '14px', color: 'var(--mu)', lineHeight: 1.55 }}>
            Includes your account metadata and all saved project blueprints, tasks, and notes in
            standard JSON format.
          </p>

          {exportSuccess && (
            <div className="if-account-success" role="status">
              <Icon name="check" size={15} />
              <span>{exportSuccess}</span>
            </div>
          )}

          <ErrorState message={exportError} />

          <div>
            <Button
              variant="secondary"
              id="btn-export-account-data"
              loading={isExporting}
              disabled={isExporting}
              onClick={handleExportData}
              icon={!isExporting ? <Icon name="download" size={15} /> : null}
            >
              {isExporting ? 'Generating export...' : 'Export data (JSON)'}
            </Button>
          </div>
        </Card>

        {/* 5. Danger Zone */}
        <Card className="if-account-card if-danger-card" aria-labelledby="section-danger-zone">
          <div className="if-account-card__header">
            <h2 id="section-danger-zone" className="if-danger-title">
              Danger zone
            </h2>
            <p className="if-account-card__subtitle">Permanent account deletion</p>
          </div>

          <div className="if-danger-box">
            <strong>Deleting your account is permanent.</strong>
            <p>
              All saved projects, blueprints, task progress, and session tokens will be permanently
              deleted.
            </p>
          </div>

          <ErrorState message={deleteError} />

          <form onSubmit={handleDeleteAccount} className="if-account-form" noValidate>
            <Field
              id="input-delete-password"
              type="password"
              label="Current password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter password to confirm"
              autoComplete="current-password"
              required
              disabled={isDeleting}
            />

            <Field
              id="input-delete-confirmation"
              type="text"
              label="Type DELETE to confirm"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              required
              disabled={isDeleting}
            />

            <Button
              type="submit"
              id="btn-confirm-delete-account"
              variant="danger"
              loading={isDeleting}
              disabled={isDeleting || !deletePassword || deleteConfirmText.trim() !== 'DELETE'}
              icon={!isDeleting ? <Icon name="trash" size={15} /> : null}
            >
              {isDeleting ? 'Deleting account...' : 'Delete account'}
            </Button>
          </form>
        </Card>
      </div>
    </section>
  )
}

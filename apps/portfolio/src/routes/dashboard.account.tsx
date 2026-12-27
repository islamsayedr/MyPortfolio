import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { updateProfile } from '../auth/actions.functions'
import { changePassword } from '../auth/client'
import { fieldClass } from '../dashboard/components'
import { useLocale } from '../localization'
import { primaryButtonClass } from '../ui'

export const Route = createFileRoute('/dashboard/account')({
  staticData: { breadcrumb: 'My account' }, component: AccountPage })

function AccountPage() {
  const { dashboard } = Route.useRouteContext()
  const { t } = useLocale()
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [passwordPending, setPasswordPending] = useState(false)
  const [passwordStatus, setPasswordStatus] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const user = dashboard.user
  if (!user) return null
  return <section className="space-y-6">
    <h1 className="sr-only">{t('My account')}</h1>
    <form className="max-w-xl space-y-6 border border-ink/10 bg-white p-6 md:p-8" onSubmit={async event => {
      event.preventDefault()
      const displayName = String(new FormData(event.currentTarget).get('displayName') ?? '')
      setPending(true); setStatus(''); setError('')
      try { await updateProfile({ data: { displayName } }); await router.invalidate(); setStatus('Profile saved.') } catch { setError('Unable to save your profile.') } finally { setPending(false) }
    }}>
      <label className="block text-sm font-medium">{t('Display name')}<input key={user.displayName} className={`${fieldClass} mt-2`} name="displayName" autoComplete="name" defaultValue={user.displayName} maxLength={120} required disabled={pending} /></label>
      <div><p className="mb-2 text-sm font-medium">{t('Email')}</p><p className="break-all text-sm text-muted" dir="ltr">{user.email}</p></div>
      <div><p className="mb-2 text-sm font-medium">{t('Account role')}</p><p className="text-sm text-muted">{t('Administrator')}</p></div>
      {error && <p className="text-sm text-accent" role="alert">{t(error)}</p>}
      {status && <p className="text-sm text-muted" role="status">{t(status)}</p>}
      <button className={`${primaryButtonClass} disabled:opacity-50`} type="submit" disabled={pending}>{t(pending ? 'Saving…' : 'Save changes')}</button>
    </form>
    <form className="max-w-xl space-y-6 border border-ink/10 bg-white p-6 md:p-8" onSubmit={async event => {
      event.preventDefault()
      const form = event.currentTarget
      const data = new FormData(form)
      const currentPassword = String(data.get('currentPassword') ?? '')
      const newPassword = String(data.get('newPassword') ?? '')
      const confirmPassword = String(data.get('confirmPassword') ?? '')
      setPasswordStatus(''); setPasswordError('')
      if (newPassword.length < 8) { setPasswordError('Use a password with at least 8 characters.'); return }
      if (newPassword !== confirmPassword) { setPasswordError('New passwords do not match.'); return }
      setPasswordPending(true)
      try {
        if (!await changePassword(currentPassword, newPassword)) throw new Error('change-password failed')
        form.reset(); setPasswordStatus('Password changed.')
      } catch { setPasswordError('Unable to change your password. Check your current password and try again.') } finally { setPasswordPending(false) }
    }}>
      <h2 className="text-lg font-semibold">{t('Change password')}</h2>
      <label className="block text-sm font-medium">{t('Current password')}<input className={`${fieldClass} mt-2`} name="currentPassword" type="password" autoComplete="current-password" required disabled={passwordPending} /></label>
      <label className="block text-sm font-medium">{t('New password')}<input className={`${fieldClass} mt-2`} name="newPassword" type="password" autoComplete="new-password" minLength={8} required disabled={passwordPending} /></label>
      <label className="block text-sm font-medium">{t('Confirm new password')}<input className={`${fieldClass} mt-2`} name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required disabled={passwordPending} /></label>
      {passwordError && <p className="text-sm text-accent" role="alert">{t(passwordError)}</p>}
      {passwordStatus && <p className="text-sm text-muted" role="status">{t(passwordStatus)}</p>}
      <button className={`${primaryButtonClass} disabled:opacity-50`} type="submit" disabled={passwordPending}>{t(passwordPending ? 'Changing…' : 'Change password')}</button>
    </form>
  </section>
}

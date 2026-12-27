import { createFileRoute, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { getDashboardSession } from '../auth/actions.functions'
import { signInWithEmail } from '../auth/client'
import { DashboardError, fieldClass } from '../dashboard/components'
import { LocaleSwitcher, useLocale, localizedHead, localeFromMatches } from '../localization'
import { focusClass, primaryButtonClass } from '../ui'

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    const session = await getDashboardSession()
    if (session.user) throw redirect({ to: '/dashboard' })
    return { session }
  },
  head: ({ matches }) => localizedHead(localeFromMatches(matches), 'Sign in'),
  component: LoginPage,
  errorComponent: DashboardError,
})

function LoginPage() {
  const { session } = Route.useRouteContext()
  const { t } = useLocale()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  return <main className="flex min-h-svh flex-col bg-paper">
    <header className="flex items-center justify-between gap-4 px-6 py-5"><a className={`text-sm text-muted ${focusClass}`} href={session.publicUrl}>{t('Back to website')}</a><LocaleSwitcher /></header>
    <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center px-6 py-10">
      <section className="border border-ink/10 bg-white p-6 md:p-8">
        <img className="mb-8 size-12" src="/icons/logo.svg" alt={t('Islam Sayed')} />
        <h1 className="mb-3 font-display text-3xl font-bold">{t('Welcome back')}</h1>
        <p className="mb-7 text-sm leading-relaxed text-muted">{t('Sign in to access your dashboard.')}</p>
        {error && <p className="mb-4 text-sm text-accent" role="alert">{t(error)}</p>}
        <form className="space-y-5" onSubmit={async event => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          setPending(true); setError('')
          const ok = await signInWithEmail(String(form.get('email') ?? ''), String(form.get('password') ?? ''))
          if (ok) window.location.assign('/dashboard')
          else { setError('Invalid email or password.'); setPending(false) }
        }}>
          <label className="block text-sm font-medium">{t('Email')}<input className={`${fieldClass} mt-2`} name="email" type="email" dir="ltr" autoComplete="email" maxLength={254} required disabled={pending} /></label>
          <label className="block text-sm font-medium">{t('Password')}<input className={`${fieldClass} mt-2`} name="password" type="password" autoComplete="current-password" minLength={1} maxLength={256} required disabled={pending} /></label>
          <button className={`${primaryButtonClass} w-full disabled:cursor-wait disabled:opacity-50`} type="submit" disabled={pending}>{t(pending ? 'Please wait…' : 'Sign in')}</button>
        </form>
      </section>
    </div>
  </main>
}

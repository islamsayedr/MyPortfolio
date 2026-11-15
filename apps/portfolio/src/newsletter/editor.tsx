import { Link, useRouter } from '@tanstack/react-router'
import { useRef, useState, type FormEvent } from 'react'
import type { Database } from '../auth/database'
import { fieldClass } from '../dashboard/components'
import { useLocale } from '../localization'
import { focusClass, primaryButtonClass } from '../ui'
import { saveSubscriber } from './admin.functions'
import { subscriberInput } from './admin-validation'

type Subscriber = Database['public']['Tables']['subscribers']['Row']

export function SubscriberEditor({ initial }: { initial: Subscriber | null }) {
  const { t } = useLocale()
  const router = useRouter()
  const [email, setEmail] = useState(initial?.email ?? '')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const submitting = useRef(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    setError('')
    const input = { email, ...(initial ? { id: initial.id, expectedEmail: initial.email } : {}) }
    try { subscriberInput(input) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Enter a valid email address.'); return }
    submitting.current = true
    setPending(true)
    try {
      await saveSubscriber({ data: input })
      await router.invalidate()
      await router.navigate({ to: '/dashboard/subscribers', search: { page: 0, q: '' } })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save this subscriber.')
    } finally { submitting.current = false; setPending(false) }
  }

  return <section className="max-w-xl">
    <h1 className="sr-only">{t(initial ? 'Edit subscriber' : 'New subscriber')}</h1>
    <p className="mb-6 text-sm text-muted">{t(initial ? 'Update the subscriber email address. The original subscription date is preserved.' : 'Add an email address only when you have permission to subscribe it.')}</p>
    {error && <p className="mb-4 text-sm text-accent" role="alert">{t(error)}</p>}
    <form onSubmit={onSubmit} aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="subscriber-email">{t('Email')}</label>
          <input id="subscriber-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} className={fieldClass} />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className={`${primaryButtonClass} disabled:cursor-wait disabled:opacity-50`}>{t(pending ? 'Saving…' : 'Save subscriber')}</button>
          <Link className={`text-sm text-muted hover:text-accent ${focusClass}`} to="/dashboard/subscribers" search={{ page: 0, q: '' }} disabled={pending}>{t('Cancel')}</Link>
        </div>
      </fieldset>
    </form>
  </section>
}

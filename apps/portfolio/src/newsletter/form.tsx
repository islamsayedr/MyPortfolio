import { useRef, useState, type FormEvent } from 'react'
import { useLocale } from '../localization'
import { focusClass } from '../ui'
import { subscribe } from './actions.functions'
import { trackEvent } from '../analytics'
import { subscriptionError } from './subscription'
import { subscriptionInput } from './validation'

export function NewsletterForm() {
  const { t } = useLocale()
  const [email, setEmail] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)
  const submitting = useRef(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    let data: { email: string }
    try {
      data = subscriptionInput({ email })
    } catch {
      setFailed(true)
      setMessage('Enter a valid email address.')
      return
    }
    submitting.current = true
    setPending(true)
    setMessage('')
    setFailed(false)
    try {
      await subscribe({ data })
      trackEvent('newsletter_subscribe')
      setEmail('')
      setMessage('Thanks for subscribing!')
    } catch {
      setFailed(true)
      setMessage(subscriptionError)
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return <form className="w-full text-start md:max-w-[460px]" onSubmit={onSubmit} aria-busy={pending}>
    <label className="sr-only" htmlFor="newsletter-email">{t('Email address for newsletter')}</label>
    <div className="relative">
      <input className={`h-[42px] w-full min-w-0 rounded-none border border-ink/15 bg-white py-2 pe-32 ps-4 text-ink ${focusClass}`} id="newsletter-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder={t('Enter your email for design updates')} required disabled={pending} value={email} onChange={event => { setEmail(event.target.value); setMessage(''); setFailed(false) }} aria-invalid={failed || undefined} aria-describedby="newsletter-status" />
      <button className={`absolute inset-y-0 end-0 inline-flex cursor-pointer items-center justify-center rounded-none border-0 bg-linear-[36deg,#8d0130,#bd0946] px-4 py-2 text-xs font-medium text-white disabled:cursor-wait disabled:opacity-60 ${focusClass}`} type="submit" disabled={pending}>{t(pending ? 'Subscribing…' : 'Subscribe')}</button>
    </div>
    <p id="newsletter-status" className={`mt-2 text-xs ${failed ? 'text-accent' : 'text-muted'}`} role="status" aria-live="polite" aria-atomic="true">{message ? t(message) : ''}</p>
  </form>
}

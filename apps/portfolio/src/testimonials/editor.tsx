import { Link, useRouter } from '@tanstack/react-router'
import { useRef, useState, type FormEvent } from 'react'
import { fieldClass } from '../dashboard/components'
import { useLocale } from '../localization'
import { focusClass, primaryButtonClass } from '../ui'
import { saveTestimonial } from './admin.functions'
import { testimonialInput } from './validation'
import type { TestimonialFields, TestimonialRow } from './types'

export function TestimonialEditor({ initial }: { initial: TestimonialRow | null }) {
  const { t } = useLocale()
  const router = useRouter()
  const [fields, setFields] = useState<TestimonialFields>(initial ? {
    comment: initial.comment, reviewer_name: initial.reviewer_name, reviewer_title: initial.reviewer_title,
    country: initial.country, published: initial.published, sort_order: initial.sort_order,
  } : { comment: '', reviewer_name: '', reviewer_title: '', country: '', published: false, sort_order: 0 })
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const submitting = useRef(false)
  const update = <K extends keyof TestimonialFields>(key: K, value: TestimonialFields[K]) => setFields(current => ({ ...current, [key]: value }))
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    setError('')
    const input = { ...fields, ...(initial ? { id: initial.id, updated_at: initial.updated_at } : {}) }
    try { testimonialInput(input) } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save this testimonial.'); return }
    submitting.current = true; setPending(true)
    try {
      await saveTestimonial({ data: input })
      await router.invalidate()
      await router.navigate({ to: '/dashboard/testimonials', search: { page: 0 } })
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save this testimonial.') }
    finally { submitting.current = false; setPending(false) }
  }
  return <section className="max-w-2xl">
    <h1 className="sr-only">{t(initial ? 'Edit testimonial' : 'New testimonial')}</h1>
    <p className="mb-6 text-sm text-muted">{t('Published testimonials appear on the landing page and reviews page. Drafts remain private.')}</p>
    {error && <p className="mb-4 text-sm text-accent" role="alert">{t(error)}</p>}
    <form onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-6">
        <div><label className="mb-2 block text-sm font-medium" htmlFor="testimonial-comment">{t('Comment')}</label><textarea id="testimonial-comment" className={fieldClass} rows={7} required maxLength={5000} value={fields.comment} onChange={event => update('comment', event.target.value)} dir="auto" /></div>
        <div><label className="mb-2 block text-sm font-medium" htmlFor="testimonial-name">{t('Reviewer name')}</label><input id="testimonial-name" className={fieldClass} required maxLength={120} value={fields.reviewer_name} onChange={event => update('reviewer_name', event.target.value)} dir="auto" /></div>
        <div><label className="mb-2 block text-sm font-medium" htmlFor="testimonial-title">{t('Reviewer title (optional)')}</label><input id="testimonial-title" className={fieldClass} maxLength={120} value={fields.reviewer_title} onChange={event => update('reviewer_title', event.target.value)} dir="auto" /></div>
        <div><label className="mb-2 block text-sm font-medium" htmlFor="testimonial-country">{t('Country')}</label><input id="testimonial-country" className={fieldClass} required maxLength={100} value={fields.country} onChange={event => update('country', event.target.value)} dir="auto" /></div>
        <div><label className="mb-2 block text-sm font-medium" htmlFor="testimonial-order">{t('Display order')}</label><input id="testimonial-order" type="number" className={fieldClass} required min={0} max={100000} step={1} value={Number.isNaN(fields.sort_order) ? '' : fields.sort_order} onChange={event => update('sort_order', event.target.valueAsNumber)} /><p className="mt-2 text-xs text-muted">{t('Lower numbers appear first. The first three published testimonials appear on the landing page.')}</p></div>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={fields.published} onChange={event => update('published', event.target.checked)} className={focusClass} />{t('Published — visible on the public website')}</label>
        <div className="flex gap-4">
          <button className={`${primaryButtonClass} disabled:cursor-wait disabled:opacity-50`} type="submit">{t(pending ? 'Saving…' : 'Save testimonial')}</button>
          <Link className={`self-center text-sm text-muted ${focusClass}`} to="/dashboard/testimonials" search={{ page: 0 }} disabled={pending}>{t('Cancel')}</Link>
        </div>
      </fieldset>
    </form>
  </section>
}

import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { getAdminTestimonials, deleteTestimonial } from '../testimonials/admin.functions'
import { testimonialSearch } from '../testimonials/validation'
import { useLocale } from '../localization'
import { focusClass, primaryButtonClass } from '../ui'

export const Route = createFileRoute('/dashboard/testimonials/')({
  validateSearch: testimonialSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.dashboard.configured ? getAdminTestimonials({ data: deps }) : null,
  component: TestimonialsPage,
})
function TestimonialsPage() {
  const result = Route.useLoaderData()
  const router = useRouter()
  const { t, number } = useLocale()
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  if (!result) return null
  const actionClass = `border border-ink/15 px-3 py-2 text-sm disabled:opacity-50 ${focusClass}`
  return <section>
    <h1 className="sr-only">{t('Testimonials')}</h1>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <p className="max-w-xl text-sm text-muted">{t('Manage client comments, reviewer names, titles, and countries. No ratings or client images.')}</p>
      <Link className={primaryButtonClass} to="/dashboard/testimonials/new" disabled={pending !== null}>{t('New testimonial')}</Link>
    </div>
    {error && <p className="mb-4 text-sm text-accent" role="alert">{t(error)}</p>}
    {status && <p className="mb-4 text-sm text-muted" role="status">{t(status)}</p>}
    <ul className="space-y-3" aria-label={t('Testimonials')} aria-busy={pending !== null}>
      {result.testimonials.map(row => <li key={row.id} className="border border-ink/10 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 wrap-anywhere"><h2 className="text-sm font-medium" dir="auto">{row.reviewer_name}</h2>{row.reviewer_title && <p className="mt-1 text-xs text-muted" dir="auto">{row.reviewer_title}</p>}<p className="mt-1 text-xs text-muted">{t(row.country)}</p></div>
          <span className={`border px-2 py-1 text-xs ${row.published ? 'border-accent/20 text-accent' : 'border-ink/15 text-muted'}`}>{t(row.published ? 'Published' : 'Draft')}</span>
        </div>
        <p className="mb-4 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-muted wrap-anywhere" dir="auto">{row.comment}</p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-muted">{t('Display order')}: {number(row.sort_order)}</span>
          <div className="flex gap-2">
            <Link className={actionClass} to="/dashboard/testimonials/$testimonialid/edit" params={{ testimonialid: row.id }} disabled={pending !== null} aria-label={t('Edit testimonial by {name}', { name: row.reviewer_name })}>{t('Edit')}</Link>
            <button type="button" className={actionClass} disabled={pending !== null} aria-label={t('Delete testimonial by {name}', { name: row.reviewer_name })} onClick={async () => {
              if (!window.confirm(t('Delete testimonial by {name}? This cannot be undone.', { name: row.reviewer_name }))) return
              setPending(row.id); setError(''); setStatus('')
              try {
                await deleteTestimonial({ data: { id: row.id, updated_at: row.updated_at } })
                if (result.testimonials.length === 1 && result.page > 0) await router.navigate({ to: '/dashboard/testimonials', search: { page: result.page - 1 } })
                else await router.invalidate()
                setStatus('Testimonial deleted.')
              } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to delete this testimonial.') }
              finally { setPending(null) }
            }}>{t(pending === row.id ? 'Deleting…' : 'Delete')}</button>
          </div>
        </div>
      </li>)}
    </ul>
    {!result.testimonials.length && <p className="border border-ink/10 bg-white p-6 text-sm text-muted">{t('No testimonials on this page.')}</p>}
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
      <div className="flex gap-3 text-muted"><span>{t('Testimonials')} ({number(result.total)})</span><span>{t('Page {page}', { page: number(result.page + 1) })}</span></div>
      <div className="flex gap-3">
        {result.page > 0 && <Link className={actionClass} to="/dashboard/testimonials" search={{ page: result.page - 1 }} disabled={pending !== null}>{t('Previous')}</Link>}
        {(result.page + 1) * result.pageSize < result.total && <Link className={actionClass} to="/dashboard/testimonials" search={{ page: result.page + 1 }} disabled={pending !== null}>{t('Next')}</Link>}
      </div>
    </div>
  </section>
}

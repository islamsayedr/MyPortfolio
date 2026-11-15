import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { deleteSubscriber, getSubscribers } from '../newsletter/admin.functions'
import { subscriberSearch } from '../newsletter/admin-validation'
import { useLocale } from '../localization'
import { focusClass, primaryButtonClass } from '../ui'

export const Route = createFileRoute('/dashboard/subscribers/')({
  validateSearch: subscriberSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.dashboard.configured ? getSubscribers({ data: deps }) : null,
  component: SubscribersPage,
})

function SubscribersPage() {
  const result = Route.useLoaderData()
  const navigate = Route.useNavigate()
  const router = useRouter()
  const search = Route.useSearch()
  const { t, number, intl } = useLocale()
  const [q, setQ] = useState(search.q)
  const [pending, setPending] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  useEffect(() => { setQ(search.q); setError(''); setStatus('') }, [search.q, search.page])
  if (!result) return null
  const date = new Intl.DateTimeFormat(intl, { dateStyle: 'medium', calendar: 'gregory', timeZone: 'UTC' })
  const actionClass = `border border-ink/15 px-3 py-2 text-sm disabled:opacity-50 ${focusClass}`
  return <section>
    <h1 className="sr-only">{t('Subscribers')}</h1>
    <p className="mb-5 text-sm text-muted">{t('Manage newsletter subscriptions. Only administrators can view this list.')}</p>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <form className="flex flex-wrap items-end gap-2" onSubmit={event => { event.preventDefault(); void navigate({ search: { q: q.trim(), page: 0 } }) }}>
        <div><label htmlFor="subscriber-search" className="mb-2 block text-xs text-muted">{t('Search subscribers')}</label>
          <input id="subscriber-search" type="search" name="q" maxLength={254} value={q} onChange={event => setQ(event.target.value)} className={`min-w-0 border border-ink/20 bg-white px-3 py-2 text-sm ${focusClass}`} disabled={pending !== null} />
        </div>
        <button className={actionClass} disabled={pending !== null} type="submit">{t('Search')}</button>
        {search.q && <Link className={actionClass} to="/dashboard/subscribers" search={{ page: 0, q: '' }} disabled={pending !== null}>{t('Clear search')}</Link>}
      </form>
      <Link className={primaryButtonClass} to="/dashboard/subscribers/new" disabled={pending !== null}>{t('New subscriber')}</Link>
    </div>
    {error && <p className="mb-4 text-sm text-accent" role="alert">{t(error)}</p>}
    {status && <p className="mb-4 text-sm text-muted" role="status">{t(status)}</p>}
    <div className="overflow-x-auto border border-ink/10 bg-white" aria-busy={pending !== null}>
      <table className="w-full min-w-[560px] text-start text-sm">
        <caption className="sr-only">{t('Newsletter subscribers')}</caption>
        <thead className="border-b border-ink/10 bg-paper"><tr>{['Email', 'Subscribed on', 'Actions'].map(label => <th scope="col" className="px-4 py-4 text-start font-medium" key={label}>{t(label)}</th>)}</tr></thead>
        <tbody>{result.subscribers.map(subscriber => <tr className="border-b border-ink/5 last:border-0" key={subscriber.id}>
          <td className="px-4 py-4"><bdi>{subscriber.email}</bdi></td>
          <td className="px-4 py-4 whitespace-nowrap text-muted">{date.format(new Date(subscriber.created_at))}</td>
          <td className="px-4 py-4"><div className="flex gap-2">
            <Link className={actionClass} to="/dashboard/subscribers/$subscriberid/edit" params={{ subscriberid: String(subscriber.id) }} disabled={pending !== null} aria-label={t('Edit {email}', { email: subscriber.email })}>{t('Edit')}</Link>
            <button type="button" className={actionClass} disabled={pending !== null} aria-label={t('Delete {email}', { email: subscriber.email })} onClick={async () => {
              if (!window.confirm(t('Delete subscription for {email}? This cannot be undone.', { email: subscriber.email }))) return
              setPending(subscriber.id); setError(''); setStatus('')
              try {
                await deleteSubscriber({ data: { id: subscriber.id, expectedEmail: subscriber.email } })
                // Avoid leaving the administrator on an empty last page.
                if (result.subscribers.length === 1 && result.page > 0) await navigate({ search: { q: result.q, page: result.page - 1 } })
                else await router.invalidate()
                setStatus('Subscriber deleted.')
              } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to delete this subscriber.') }
              finally { setPending(null) }
            }}>{t(pending === subscriber.id ? 'Deleting…' : 'Delete')}</button>
          </div></td>
        </tr>)}</tbody>
      </table>
      {result.subscribers.length === 0 && <p className="p-6 text-sm text-muted">{t(result.q ? 'No subscribers match your search.' : 'No subscribers on this page.')}</p>}
    </div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
      <div className="flex flex-wrap gap-3 text-muted">
        <span>{t('{count} subscribers', { count: number(result.total) })}</span>
        <span>{t('Page {page}', { page: number(result.page + 1) })}</span>
      </div>
      <div className="flex gap-3">
        {result.page > 0 && <Link className={actionClass} to="/dashboard/subscribers" search={{ page: result.page - 1, q: result.q }} disabled={pending !== null}>{t('Previous')}</Link>}
        {(result.page + 1) * result.pageSize < result.total && <Link className={actionClass} to="/dashboard/subscribers" search={{ page: result.page + 1, q: result.q }} disabled={pending !== null}>{t('Next')}</Link>}
      </div>
    </div>
  </section>
}

import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { getSubscriber } from '../newsletter/admin.functions'
import { SubscriberEditor } from '../newsletter/editor'
import { useLocale } from '../localization'
import { focusClass } from '../ui'

export const Route = createFileRoute('/dashboard/subscribers/$subscriberid/edit')({
  staticData: { breadcrumb: 'Edit subscriber' },
  loader: async ({ context, params }) => {
    if (!context.dashboard.configured) return null
    if (!/^[1-9][0-9]*$/.test(params.subscriberid)) throw notFound()
    const id = Number(params.subscriberid)
    if (!Number.isSafeInteger(id)) throw notFound()
    const subscriber = await getSubscriber({ data: { id } })
    if (!subscriber) throw notFound()
    return subscriber
  },
  component: EditSubscriberPage,
  notFoundComponent: SubscriberNotFound,
})

function EditSubscriberPage() {
  const subscriber = Route.useLoaderData()
  return subscriber ? <SubscriberEditor key={subscriber.id + subscriber.email} initial={subscriber} /> : null
}

function SubscriberNotFound() {
  const { t } = useLocale()
  return <section>
    <h1 className="mb-4 font-display text-2xl font-bold">{t('Subscriber not found')}</h1>
    <Link className={`text-sm text-accent ${focusClass}`} to="/dashboard/subscribers" search={{ page: 0, q: '' }}>{t('Back to subscribers')}</Link>
  </section>
}

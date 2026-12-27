import { createFileRoute, Link } from '@tanstack/react-router'
import { getDashboardCounts } from '../auth/actions.functions'
import { useLocale } from '../localization'
import { focusClass } from '../ui'

export const Route = createFileRoute('/dashboard/')({
  staticData: { breadcrumb: 'Overview' },
  loader: () => getDashboardCounts(),
  component: OverviewPage,
})

function OverviewPage() {
  const counts = Route.useLoaderData()
  const { t, number } = useLocale()
  const cards = [
    { to: '/dashboard/work', search: { page: 0 }, label: 'Work', count: counts.work, description: 'Manage portfolio projects.' },
    { to: '/dashboard/testimonials', search: { page: 0 }, label: 'Testimonials', count: counts.testimonials, description: 'Manage published reviews.' },
    { to: '/dashboard/subscribers', search: { page: 0, q: '' }, label: 'Subscribers', count: counts.subscribers, description: 'Manage newsletter subscribers.' },
  ] as const
  return <section>
    <h1 className="sr-only">{t('Overview')}</h1>
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map(card => <Link key={card.to} to={card.to} search={card.search} className={`block border border-ink/10 bg-white p-6 hover:border-accent/40 ${focusClass}`}>
        <h2 className="mb-3 font-display text-2xl font-bold">{t(card.label)}</h2>
        <p className="mb-3 text-3xl font-medium text-accent">{number(card.count)}</p>
        <p className="text-sm text-muted">{t(card.description)}</p>
      </Link>)}
    </div>
  </section>
}

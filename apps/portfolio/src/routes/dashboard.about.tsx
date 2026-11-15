import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router'
import { useLocale } from '../localization'
import { focusClass } from '../ui'

export const Route = createFileRoute('/dashboard/about')({
  beforeLoad: ({ context }) => {
    if (context.dashboard.configured && context.dashboard.user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  staticData: { breadcrumb: 'About' },
  component: AboutLayout,
})
function AboutLayout() {
  const { t } = useLocale()
  return <>
    <nav className="mb-8 flex flex-wrap gap-2 border-b border-ink/10 pb-4" aria-label={t('About management')}>
      {([
        { to: '/dashboard/about/brief', label: 'Brief summary' },
        { to: '/dashboard/about/skills', label: 'Skills & tools' },
        { to: '/dashboard/about/history', label: 'Work history' },
      ] as const).map(item => <Link key={item.to} to={item.to} className={`border border-ink/15 bg-white px-3 py-2 text-sm text-muted hover:text-accent ${focusClass}`} activeProps={{ className: '!border-accent !text-accent bg-accent/5' }}>{t(item.label)}</Link>)}
      <Link className={`ms-auto px-3 py-2 text-sm text-accent ${focusClass}`} to="/about">{t('View about page')}</Link>
    </nav>
    <Outlet />
  </>
}

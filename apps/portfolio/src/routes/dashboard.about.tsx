import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { useLocale } from '../localization'
import { TabNav, TabLink } from '../ui/tabs'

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
    <div className="mb-8 flex flex-wrap items-center gap-4">
      <TabNav aria-label={t('About management')} className="flex-1">
      {([
        { to: '/dashboard/about/brief', label: 'Brief summary' },
        { to: '/dashboard/about/skills', label: 'Skills & tools' },
        { to: '/dashboard/about/history', label: 'Work history' },
      ] as const).map(item => <TabLink key={item.to} to={item.to}>{t(item.label)}</TabLink>)}
      </TabNav>
    </div>
    <Outlet />
  </>
}

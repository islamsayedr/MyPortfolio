import { createFileRoute } from '@tanstack/react-router'
import { HistoryEditor } from '../about/editors'

export const Route = createFileRoute('/dashboard/about/history/new')({
  staticData: { breadcrumb: 'New work history entry' },
  component: () => <HistoryEditor initial={null} />,
})

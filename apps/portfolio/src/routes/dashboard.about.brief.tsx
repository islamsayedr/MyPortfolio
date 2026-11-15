import { createFileRoute } from '@tanstack/react-router'
import { getAboutBrief } from '../about/admin.functions'
import { BriefEditor } from '../about/editors'

export const Route = createFileRoute('/dashboard/about/brief')({
  staticData: { breadcrumb: 'Brief summary' },
  loader: ({ context }) => context.dashboard.configured ? getAboutBrief() : null,
  component: BriefPage,
})
function BriefPage() {
  const row = Route.useLoaderData()
  return row ? <BriefEditor initial={row} /> : null
}

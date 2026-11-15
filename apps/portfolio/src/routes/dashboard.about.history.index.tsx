import { createFileRoute } from '@tanstack/react-router'
import { getAboutHistory } from '../about/admin.functions'
import { AboutAdminList } from '../about/admin-shared'
import { aboutSearch } from '../about/validation'

export const Route = createFileRoute('/dashboard/about/history/')({
  validateSearch: aboutSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.dashboard.configured ? getAboutHistory({ data: deps }) : null,
  component: ContentList,
})
function ContentList() {
  const result = Route.useLoaderData()
  return result ? <AboutAdminList kind="history" result={result} /> : null
}

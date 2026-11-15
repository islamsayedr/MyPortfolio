import { createFileRoute } from '@tanstack/react-router'
import { getAboutSkills } from '../about/admin.functions'
import { AboutAdminList } from '../about/admin-shared'
import { aboutSearch } from '../about/validation'

export const Route = createFileRoute('/dashboard/about/skills/')({
  validateSearch: aboutSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.dashboard.configured ? getAboutSkills({ data: deps }) : null,
  component: ContentList,
})
function ContentList() {
  const result = Route.useLoaderData()
  return result ? <AboutAdminList kind="skills" result={result} /> : null
}

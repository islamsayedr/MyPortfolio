import { createFileRoute, notFound } from '@tanstack/react-router'
import { getAboutSkill } from '../about/admin.functions'
import { AboutItemNotFound } from '../about/admin-shared'
import { SkillEditor } from '../about/editors'
import { aboutId } from '../about/validation'

export const Route = createFileRoute('/dashboard/about/skills/$skillid/edit')({
  staticData: { breadcrumb: 'Edit skill' },
  loader: async ({ context, params }) => {
    if (!context.dashboard.configured) return null
    const input = { id: params.skillid }
    try { aboutId(input) } catch { throw notFound() }
    const row = await getAboutSkill({ data: input })
    if (!row) throw notFound()
    return row
  },
  component: EditContent,
  notFoundComponent: AboutItemNotFound,
})
function EditContent() {
  const row = Route.useLoaderData()
  return row ? <SkillEditor key={row.id + row.updated_at} initial={row} /> : null
}

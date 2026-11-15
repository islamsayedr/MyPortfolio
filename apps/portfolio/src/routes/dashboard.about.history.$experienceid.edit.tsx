import { createFileRoute, notFound } from '@tanstack/react-router'
import { getAboutExperience } from '../about/admin.functions'
import { AboutItemNotFound } from '../about/admin-shared'
import { HistoryEditor } from '../about/editors'
import { aboutId } from '../about/validation'

export const Route = createFileRoute('/dashboard/about/history/$experienceid/edit')({
  staticData: { breadcrumb: 'Edit work history entry' },
  loader: async ({ context, params }) => {
    if (!context.dashboard.configured) return null
    const input = { id: params.experienceid }
    try { aboutId(input) } catch { throw notFound() }
    const row = await getAboutExperience({ data: input })
    if (!row) throw notFound()
    return row
  },
  component: EditContent,
  notFoundComponent: AboutItemNotFound,
})
function EditContent() {
  const row = Route.useLoaderData()
  return row ? <HistoryEditor key={row.id + row.updated_at} initial={row} /> : null
}

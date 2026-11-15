import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { getAdminTestimonial } from '../testimonials/admin.functions'
import { testimonialId } from '../testimonials/validation'
import { TestimonialEditor } from '../testimonials/editor'
import { useLocale } from '../localization'
import { focusClass } from '../ui'

export const Route = createFileRoute('/dashboard/testimonials/$testimonialid/edit')({
  staticData: { breadcrumb: 'Edit testimonial' },
  loader: async ({ context, params }) => {
    if (!context.dashboard.configured) return null
    const input = { id: params.testimonialid }
    try { testimonialId(input) } catch { throw notFound() }
    const row = await getAdminTestimonial({ data: input })
    if (!row) throw notFound()
    return row
  },
  component: EditTestimonial,
  notFoundComponent: TestimonialNotFound,
})
function EditTestimonial() {
  const row = Route.useLoaderData()
  return row ? <TestimonialEditor key={row.id + row.updated_at} initial={row} /> : null
}
function TestimonialNotFound() {
  const { t } = useLocale()
  return <section><h1 className="mb-4 font-display text-2xl font-bold">{t('Testimonial not found')}</h1><Link className={`text-sm text-accent ${focusClass}`} to="/dashboard/testimonials" search={{ page: 0 }}>{t('Back to testimonials')}</Link></section>
}

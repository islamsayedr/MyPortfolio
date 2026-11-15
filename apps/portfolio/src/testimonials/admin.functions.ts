import { createServerFn } from '@tanstack/react-start'
import { testimonialId, testimonialIdentity, testimonialInput, testimonialPage } from './validation'

const stale = 'This testimonial changed or was deleted. Reload before trying again.'
export const getAdminTestimonials = createServerFn({ method: 'GET' }).validator(testimonialPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const pageSize = 20
  const { data: testimonials, count, error } = await client.from('testimonials').select('*', { count: 'exact' }).order('sort_order').order('created_at').order('id')
    .range(data.page * pageSize, (data.page + 1) * pageSize - 1)
  if (error) throw new Error('Unable to load testimonials. Check the testimonials migration.')
  return { testimonials: testimonials ?? [], total: count ?? 0, page: data.page, pageSize }
})
export const getAdminTestimonial = createServerFn({ method: 'GET' }).validator(testimonialId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: testimonial, error } = await client.from('testimonials').select('*').eq('id', data.id).maybeSingle()
  if (error) throw new Error('Unable to load testimonials. Check the testimonials migration.')
  return testimonial
})
export const saveTestimonial = createServerFn({ method: 'POST' }).validator(testimonialInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const query = data.identity
    ? client.from('testimonials').update(data.fields).eq('id', data.identity.id).eq('updated_at', data.identity.updated_at)
    : client.from('testimonials').insert(data.fields)
  const { data: testimonial, error } = await query.select('*').maybeSingle()
  if (error) throw new Error('Unable to save this testimonial.')
  if (!testimonial) throw new Error(stale)
  return testimonial
})
export const deleteTestimonial = createServerFn({ method: 'POST' }).validator(testimonialIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: testimonial, error } = await client.from('testimonials').delete().eq('id', data.id).eq('updated_at', data.updated_at).select('id').maybeSingle()
  if (error) throw new Error('Unable to delete this testimonial.')
  if (!testimonial) throw new Error(stale)
  return { success: true }
})

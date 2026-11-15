function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid testimonial request.')
  return input as Record<string, unknown>
}
function text(value: unknown, max: number, message: string, optional = false) {
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.trim().length > max) throw new Error(message)
  return value.trim()
}
export function testimonialId(input: unknown) {
  const { id } = record(input)
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Invalid testimonial.')
  return { id }
}
export function testimonialIdentity(input: unknown) {
  const value = record(input)
  const version = value.updated_at
  if (typeof version !== 'string' || version.length > 40 || !/^\d{4}-\d\d-\d\dT/.test(version) || !Number.isFinite(Date.parse(version))) throw new Error('Invalid testimonial version.')
  return { ...testimonialId(value), updated_at: version }
}
export function testimonialInput(input: unknown) {
  const value = record(input)
  if (typeof value.published !== 'boolean') throw new Error('Choose whether the testimonial is published.')
  if (typeof value.sort_order !== 'number' || !Number.isInteger(value.sort_order) || value.sort_order < 0 || value.sort_order > 100000) throw new Error('Use an order from 0 to 100000.')
  return {
    identity: value.id === undefined ? null : testimonialIdentity(value),
    fields: {
      comment: text(value.comment, 5000, 'Use a comment from 1 to 5000 characters.'),
      reviewer_name: text(value.reviewer_name, 120, 'Use a reviewer name from 1 to 120 characters.'),
      reviewer_title: text(value.reviewer_title ?? '', 120, 'Use up to 120 characters for the reviewer title.', true),
      country: text(value.country, 100, 'Use a country name from 1 to 100 characters.'),
      published: value.published,
      sort_order: value.sort_order,
    },
  }
}
export function testimonialPage(input: unknown) {
  const { page = 0 } = record(input)
  if (typeof page !== 'number' || !Number.isInteger(page) || page < 0 || page > 10000) throw new Error('Invalid page.')
  return { page }
}
export function testimonialSearch(search: { page?: unknown }) {
  const page = Number(search.page ?? 0)
  return { page: Number.isInteger(page) && page >= 0 && page <= 10000 ? page : 0 }
}

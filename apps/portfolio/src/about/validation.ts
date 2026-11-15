function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid about request.')
  return input as Record<string, unknown>
}
function text(value: unknown, maximum: number, message: string) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maximum) throw new Error(message)
  return value.trim()
}
function version(value: unknown) {
  if (typeof value !== 'string' || value.length > 40 || !/^\d{4}-\d\d-\d\dT/.test(value) || !Number.isFinite(Date.parse(value))) throw new Error('Invalid content version.')
  return value
}
export function aboutId(input: unknown) {
  const { id } = record(input)
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Invalid content item.')
  return { id }
}
export function aboutIdentity(input: unknown) {
  const value = record(input)
  return { ...aboutId(value), updated_at: version(value.updated_at) }
}
function identity(value: Record<string, unknown>) {
  return value.id === undefined ? null : aboutIdentity(value)
}
export function briefInput(input: unknown) {
  const value = record(input)
  if (typeof value.brief !== 'string' || value.brief.trim().length > 10000) throw new Error('Use up to 10000 characters for the brief.')
  return { brief: value.brief.trim(), updated_at: version(value.updated_at) }
}
export function skillInput(input: unknown) {
  const value = record(input)
  const sort_order = value.sort_order
  if (typeof sort_order !== 'number' || !Number.isInteger(sort_order) || sort_order < 0 || sort_order > 100000) throw new Error('Use an order from 0 to 100000.')
  return { identity: identity(value), fields: { name: text(value.name, 100, 'Use a skill name from 1 to 100 characters.'), sort_order } }
}
function month(value: unknown) {
  if (typeof value !== 'string' || !/^(19\d{2}|20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(value)) throw new Error('Use a valid month between 1900 and 2100.')
  return value + '-01'
}
export function historyInput(input: unknown) {
  const value = record(input)
  const start_month = month(value.start)
  if (typeof value.current !== 'boolean') throw new Error('Choose whether this is a current role.')
  const end_month = value.current ? null : month(value.end)
  if (end_month && end_month < start_month) throw new Error('The end month must not be before the start month.')
  if (!Array.isArray(value.skills) || value.skills.length > 20) throw new Error('Use up to 20 role skills.')
  const skills = [...new Set(value.skills.map(skill => text(skill, 100, 'Each role skill must contain 1 to 100 characters.')))]
  return { identity: identity(value), fields: {
    title: text(value.title, 120, 'Use a role title from 1 to 120 characters.'),
    company: text(value.company, 120, 'Use a company name from 1 to 120 characters.'),
    start_month, end_month, skills,
  } }
}
export function aboutPage(input: unknown) {
  const value = record(input)
  const page = value.page ?? 0
  if (typeof page !== 'number' || !Number.isInteger(page) || page < 0 || page > 10000) throw new Error('Invalid page.')
  return { page }
}
export function aboutSearch(search: { page?: unknown }) {
  const page = Number(search.page ?? 0)
  return { page: Number.isInteger(page) && page >= 0 && page <= 10000 ? page : 0 }
}

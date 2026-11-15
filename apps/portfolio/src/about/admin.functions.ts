import { createServerFn } from '@tanstack/react-start'
import { aboutId, aboutIdentity, aboutPage, briefInput, historyInput, skillInput } from './validation'

const stale = 'This content changed or was deleted. Reload before trying again.'

export const getAboutBrief = createServerFn({ method: 'GET' }).handler(async () => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data, error } = await client.from('about_profile').select('*').eq('id', true).single()
  if (error) throw new Error('Unable to load about content. Check the about migration.')
  return data
})
export const saveAboutBrief = createServerFn({ method: 'POST' }).validator(briefInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: row, error } = await client.from('about_profile').update({ brief: data.brief }).eq('id', true).eq('updated_at', data.updated_at).select('*').maybeSingle()
  if (error) throw new Error('Unable to save about content.')
  if (!row) throw new Error(stale)
  return row
})
export const getAboutSkills = createServerFn({ method: 'GET' }).validator(aboutPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const pageSize = 20
  const { data: rows, count, error } = await client.from('about_skills').select('*', { count: 'exact' }).order('sort_order').order('name').order('id').range(data.page * pageSize, (data.page + 1) * pageSize - 1)
  if (error) throw new Error('Unable to load about content. Check the about migration.')
  return { rows: rows ?? [], total: count ?? 0, page: data.page, pageSize }
})
export const getAboutSkill = createServerFn({ method: 'GET' }).validator(aboutId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: row, error } = await client.from('about_skills').select('*').eq('id', data.id).maybeSingle()
  if (error) throw new Error('Unable to load about content. Check the about migration.')
  return row
})
export const saveAboutSkill = createServerFn({ method: 'POST' }).validator(skillInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const query = data.identity ? client.from('about_skills').update(data.fields).eq('id', data.identity.id).eq('updated_at', data.identity.updated_at) : client.from('about_skills').insert(data.fields)
  const { data: row, error } = await query.select('*').maybeSingle()
  if (error?.code === '23505') throw new Error('This skill already exists.')
  if (error) throw new Error('Unable to save about content.')
  if (!row) throw new Error(stale)
  return row
})
export const deleteAboutSkill = createServerFn({ method: 'POST' }).validator(aboutIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: row, error } = await client.from('about_skills').delete().eq('id', data.id).eq('updated_at', data.updated_at).select('id').maybeSingle()
  if (error) throw new Error('Unable to delete about content.')
  if (!row) throw new Error(stale)
  return { success: true }
})
export const getAboutHistory = createServerFn({ method: 'GET' }).validator(aboutPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const pageSize = 20
  const { data: rows, count, error } = await client.from('about_work_history').select('*', { count: 'exact' }).order('start_month', { ascending: false }).order('id').range(data.page * pageSize, (data.page + 1) * pageSize - 1)
  if (error) throw new Error('Unable to load about content. Check the about migration.')
  return { rows: rows ?? [], total: count ?? 0, page: data.page, pageSize }
})
export const getAboutExperience = createServerFn({ method: 'GET' }).validator(aboutId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: row, error } = await client.from('about_work_history').select('*').eq('id', data.id).maybeSingle()
  if (error) throw new Error('Unable to load about content. Check the about migration.')
  return row
})
export const saveAboutExperience = createServerFn({ method: 'POST' }).validator(historyInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const query = data.identity ? client.from('about_work_history').update(data.fields).eq('id', data.identity.id).eq('updated_at', data.identity.updated_at) : client.from('about_work_history').insert(data.fields)
  const { data: row, error } = await query.select('*').maybeSingle()
  if (error) throw new Error('Unable to save about content.')
  if (!row) throw new Error(stale)
  return row
})
export const deleteAboutExperience = createServerFn({ method: 'POST' }).validator(aboutIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: row, error } = await client.from('about_work_history').delete().eq('id', data.id).eq('updated_at', data.updated_at).select('id').maybeSingle()
  if (error) throw new Error('Unable to delete about content.')
  if (!row) throw new Error(stale)
  return { success: true }
})

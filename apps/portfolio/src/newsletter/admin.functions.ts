import { createServerFn } from '@tanstack/react-start'
import { emailSearchPattern, subscriberId, subscriberIdentity, subscriberInput, subscriberPage } from './admin-validation'

const columns = 'id,email,created_at' as const

export const getSubscribers = createServerFn({ method: 'GET' }).validator(subscriberPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const pageSize = 20
  let query = client.from('subscribers').select(columns, { count: 'exact' })
  if (data.q) query = query.ilike('email', emailSearchPattern(data.q))
  const { data: subscribers, count, error } = await query.order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(data.page * pageSize, (data.page + 1) * pageSize - 1)
  if (error) throw new Error('Unable to load subscribers. Please try again.')
  return { subscribers: subscribers ?? [], total: count ?? 0, page: data.page, q: data.q, pageSize }
})

export const getSubscriber = createServerFn({ method: 'GET' }).validator(subscriberId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: subscriber, error } = await client.from('subscribers').select(columns).eq('id', data.id).maybeSingle()
  if (error) throw new Error('Unable to load subscribers. Please try again.')
  return subscriber
})

export const saveSubscriber = createServerFn({ method: 'POST' }).validator(subscriberInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const query = data.identity
    ? client.from('subscribers').update({ email: data.email }).eq('id', data.identity.id).eq('email', data.identity.expectedEmail)
    : client.from('subscribers').insert({ email: data.email })
  const { data: subscriber, error } = await query.select(columns).maybeSingle()
  if (error?.code === '23505') throw new Error('This email is already subscribed.')
  if (error) throw new Error('Unable to save this subscriber.')
  if (!subscriber) throw new Error('This subscriber changed or was deleted. Reload before trying again.')
  return subscriber
})

export const deleteSubscriber = createServerFn({ method: 'POST' }).validator(subscriberIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { client } = await requireAdmin()
  const { data: subscriber, error } = await client.from('subscribers').delete().eq('id', data.id).eq('email', data.expectedEmail).select('id').maybeSingle()
  if (error) throw new Error('Unable to delete this subscriber.')
  if (!subscriber) throw new Error('This subscriber changed or was deleted. Reload before trying again.')
  return { success: true }
})

import { createServerFn } from '@tanstack/react-start'
import { and, count, desc, eq, sql } from 'drizzle-orm'
import { subscribers } from '../db/schema'
import { emailSearchPattern, subscriberId, subscriberIdentity, subscriberInput, subscriberPage } from './admin-validation'

type SubscriberRecord = typeof subscribers.$inferSelect
function subscriberRow(record: SubscriberRecord) {
  return { id: record.id, email: record.email, created_at: record.createdAt }
}

export const getSubscribers = createServerFn({ method: 'GET' }).validator(subscriberPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const pageSize = 20
  const filter = data.q ? sql`lower(${subscribers.email}) LIKE ${emailSearchPattern(data.q.toLowerCase())} ESCAPE '\'` : undefined
  const [rows, totals] = await Promise.all([
    db.select().from(subscribers).where(filter)
      .orderBy(desc(subscribers.createdAt), desc(subscribers.id))
      .limit(pageSize).offset(data.page * pageSize),
    db.select({ value: count() }).from(subscribers).where(filter),
  ])
  return { subscribers: rows.map(subscriberRow), total: totals[0]?.value ?? 0, page: data.page, q: data.q, pageSize }
})
export const getSubscriber = createServerFn({ method: 'GET' }).validator(subscriberId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.select().from(subscribers).where(eq(subscribers.id, data.id)).limit(1)
  return rows[0] ? subscriberRow(rows[0]) : null
})
export const saveSubscriber = createServerFn({ method: 'POST' }).validator(subscriberInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { nextTimestamp } = await import('../db/index.server')
  const { db } = await requireAdmin()
  try {
    if (data.identity) {
      const rows = await db.update(subscribers)
        .set({ email: data.email })
        .where(and(eq(subscribers.id, data.identity.id), eq(subscribers.email, data.identity.expectedEmail)))
        .returning()
      if (!rows[0]) throw new Error('This subscriber changed or was deleted. Reload before trying again.')
      return subscriberRow(rows[0])
    }
    const rows = await db.insert(subscribers)
      .values({ email: data.email, createdAt: nextTimestamp() })
      .returning()
    return subscriberRow(rows[0])
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('This subscriber changed')) throw error
    if (error instanceof Error && /unique/i.test(error.message)) throw new Error('This email is already subscribed.')
    throw new Error('Unable to save this subscriber.')
  }
})
export const deleteSubscriber = createServerFn({ method: 'POST' }).validator(subscriberIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.delete(subscribers)
    .where(and(eq(subscribers.id, data.id), eq(subscribers.email, data.expectedEmail)))
    .returning({ id: subscribers.id })
  if (!rows[0]) throw new Error('This subscriber changed or was deleted. Reload before trying again.')
  return { success: true }
})

import { createServerFn } from '@tanstack/react-start'
import { count, eq } from 'drizzle-orm'
import { profileInput } from './validation'

export const getDashboardSession = createServerFn({ method: 'GET' }).handler(async () => {
  const { dashboardSession } = await import('./session.server')
  return dashboardSession()
})

export const updateProfile = createServerFn({ method: 'POST' }).validator(profileInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('./session.server')
  const { user: userTable } = await import('../db/schema')
  const { db, user } = await requireAdmin()
  const rows = await db.update(userTable)
    .set({ name: data.displayName, updatedAt: new Date() })
    .where(eq(userTable.id, user.id))
    .returning({ displayName: userTable.name })
  if (!rows[0]) throw new Error('Unable to save your profile.')
  return { displayName: rows[0].displayName }
})

export const getDashboardCounts = createServerFn({ method: 'GET' }).handler(async () => {
  const { requireAdmin } = await import('./session.server')
  const { subscribers, testimonials, workProjects } = await import('../db/schema')
  const { db } = await requireAdmin()
  const [work, reviews, subs] = await Promise.all([
    db.select({ value: count() }).from(workProjects),
    db.select({ value: count() }).from(testimonials),
    db.select({ value: count() }).from(subscribers),
  ])
  return { work: work[0]?.value ?? 0, testimonials: reviews[0]?.value ?? 0, subscribers: subs[0]?.value ?? 0 }
})

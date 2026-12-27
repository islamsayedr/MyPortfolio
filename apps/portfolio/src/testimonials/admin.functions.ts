import { createServerFn } from '@tanstack/react-start'
import { and, asc, count, eq } from 'drizzle-orm'
import { testimonials } from '../db/schema'
import { testimonialId, testimonialIdentity, testimonialInput, testimonialPage } from './validation'

const stale = 'This testimonial changed or was deleted. Reload before trying again.'

type TestimonialRecord = typeof testimonials.$inferSelect
function testimonialRow(record: TestimonialRecord) {
  return {
    id: record.id,
    comment: record.comment,
    reviewer_name: record.reviewerName,
    reviewer_title: record.reviewerTitle,
    country: record.country,
    published: record.published,
    sort_order: record.sortOrder,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  }
}

export const getAdminTestimonials = createServerFn({ method: 'GET' }).validator(testimonialPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const pageSize = 20
  const [rows, totals] = await Promise.all([
    db.select().from(testimonials)
      .orderBy(asc(testimonials.sortOrder), asc(testimonials.createdAt), asc(testimonials.id))
      .limit(pageSize).offset(data.page * pageSize),
    db.select({ value: count() }).from(testimonials),
  ])
  return { testimonials: rows.map(testimonialRow), total: totals[0]?.value ?? 0, page: data.page, pageSize }
})
export const getAdminTestimonial = createServerFn({ method: 'GET' }).validator(testimonialId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.select().from(testimonials).where(eq(testimonials.id, data.id)).limit(1)
  return rows[0] ? testimonialRow(rows[0]) : null
})
export const saveTestimonial = createServerFn({ method: 'POST' }).validator(testimonialInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { nextTimestamp } = await import('../db/index.server')
  const { db } = await requireAdmin()
  const fields = {
    comment: data.fields.comment,
    reviewerName: data.fields.reviewer_name,
    reviewerTitle: data.fields.reviewer_title,
    country: data.fields.country,
    published: data.fields.published,
    sortOrder: data.fields.sort_order,
  }
  try {
    if (data.identity) {
      const rows = await db.update(testimonials)
        .set({ ...fields, updatedAt: nextTimestamp(data.identity.updated_at) })
        .where(and(eq(testimonials.id, data.identity.id), eq(testimonials.updatedAt, data.identity.updated_at)))
        .returning()
      if (!rows[0]) throw new Error(stale)
      return testimonialRow(rows[0])
    }
    const now = nextTimestamp()
    const rows = await db.insert(testimonials)
      .values({ id: crypto.randomUUID(), ...fields, createdAt: now, updatedAt: now })
      .returning()
    return testimonialRow(rows[0])
  } catch (error) {
    if (error instanceof Error && error.message === stale) throw error
    throw new Error('Unable to save this testimonial.')
  }
})
export const deleteTestimonial = createServerFn({ method: 'POST' }).validator(testimonialIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.delete(testimonials)
    .where(and(eq(testimonials.id, data.id), eq(testimonials.updatedAt, data.updated_at)))
    .returning({ id: testimonials.id })
  if (!rows[0]) throw new Error(stale)
  return { success: true }
})

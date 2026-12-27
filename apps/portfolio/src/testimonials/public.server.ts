import { and, asc, count, eq } from 'drizzle-orm'
import { getDb } from '../db/index.server'
import { testimonials } from '../db/schema'
import type { PublicTestimonialPage } from './types'

// Only published testimonials are visible, even when browsing signed in.
export async function readTestimonials(page = 0, pageSize = 20): Promise<PublicTestimonialPage> {
  try {
    const db = getDb()
    const [rows, totals] = await Promise.all([
      db.select({
        id: testimonials.id,
        comment: testimonials.comment,
        reviewer_name: testimonials.reviewerName,
        reviewer_title: testimonials.reviewerTitle,
        country: testimonials.country,
      }).from(testimonials)
        .where(eq(testimonials.published, true))
        .orderBy(asc(testimonials.sortOrder), asc(testimonials.createdAt), asc(testimonials.id))
        .limit(pageSize).offset(page * pageSize),
      db.select({ value: count() }).from(testimonials).where(and(eq(testimonials.published, true))),
    ])
    return { testimonials: rows, total: totals[0]?.value ?? 0, page, pageSize, unavailable: false }
  } catch {
    return { testimonials: [], total: 0, page, pageSize, unavailable: true }
  }
}

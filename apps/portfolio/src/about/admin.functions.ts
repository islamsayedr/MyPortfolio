import { createServerFn } from '@tanstack/react-start'
import { and, asc, count, desc, eq } from 'drizzle-orm'
import { aboutProfile, aboutSkills, aboutWorkHistory } from '../db/schema'
import { aboutId, aboutIdentity, aboutPage, briefInput, historyInput, skillInput } from './validation'

const stale = 'This content changed or was deleted. Reload before trying again.'
const unavailable = 'Unable to load about content. Please try again.'

type SkillRecord = typeof aboutSkills.$inferSelect
type HistoryRecord = typeof aboutWorkHistory.$inferSelect

async function skillRow(record: SkillRecord) {
  return { id: record.id, name: record.name, sort_order: record.sortOrder, updated_at: record.updatedAt }
}
async function historyRow(record: HistoryRecord) {
  const { parseJsonArray } = await import('../db/index.server')
  return {
    id: record.id,
    title: record.title,
    company: record.company,
    start_month: record.startMonth,
    end_month: record.endMonth,
    skills: parseJsonArray(record.skills),
    updated_at: record.updatedAt,
  }
}

export const getAboutBrief = createServerFn({ method: 'GET' }).handler(async () => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.select().from(aboutProfile).where(eq(aboutProfile.id, 1)).limit(1)
  if (!rows[0]) throw new Error(unavailable)
  return { id: true, brief: rows[0].brief, updated_at: rows[0].updatedAt }
})
export const saveAboutBrief = createServerFn({ method: 'POST' }).validator(briefInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { nextTimestamp } = await import('../db/index.server')
  const { db } = await requireAdmin()
  const rows = await db.update(aboutProfile)
    .set({ brief: data.brief, updatedAt: nextTimestamp(data.updated_at) })
    .where(and(eq(aboutProfile.id, 1), eq(aboutProfile.updatedAt, data.updated_at)))
    .returning()
  if (!rows[0]) throw new Error(stale)
  return { id: true, brief: rows[0].brief, updated_at: rows[0].updatedAt }
})
export const getAboutSkills = createServerFn({ method: 'GET' }).validator(aboutPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const pageSize = 20
  const [rows, totals] = await Promise.all([
    db.select().from(aboutSkills)
      .orderBy(asc(aboutSkills.sortOrder), asc(aboutSkills.name), asc(aboutSkills.id))
      .limit(pageSize).offset(data.page * pageSize),
    db.select({ value: count() }).from(aboutSkills),
  ])
  return { rows: await Promise.all(rows.map(skillRow)), total: totals[0]?.value ?? 0, page: data.page, pageSize }
})
export const getAboutSkill = createServerFn({ method: 'GET' }).validator(aboutId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.select().from(aboutSkills).where(eq(aboutSkills.id, data.id)).limit(1)
  return rows[0] ? skillRow(rows[0]) : null
})
export const saveAboutSkill = createServerFn({ method: 'POST' }).validator(skillInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { nextTimestamp } = await import('../db/index.server')
  const { db } = await requireAdmin()
  try {
    if (data.identity) {
      const rows = await db.update(aboutSkills)
        .set({ name: data.fields.name, sortOrder: data.fields.sort_order, updatedAt: nextTimestamp(data.identity.updated_at) })
        .where(and(eq(aboutSkills.id, data.identity.id), eq(aboutSkills.updatedAt, data.identity.updated_at)))
        .returning()
      if (!rows[0]) throw new Error(stale)
      return skillRow(rows[0])
    }
    const rows = await db.insert(aboutSkills)
      .values({ id: crypto.randomUUID(), name: data.fields.name, sortOrder: data.fields.sort_order, updatedAt: nextTimestamp() })
      .returning()
    return skillRow(rows[0])
  } catch (error) {
    if (error instanceof Error && error.message === stale) throw error
    if (error instanceof Error && /unique/i.test(error.message)) throw new Error('This skill already exists.')
    throw new Error('Unable to save about content.')
  }
})
export const deleteAboutSkill = createServerFn({ method: 'POST' }).validator(aboutIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.delete(aboutSkills)
    .where(and(eq(aboutSkills.id, data.id), eq(aboutSkills.updatedAt, data.updated_at)))
    .returning({ id: aboutSkills.id })
  if (!rows[0]) throw new Error(stale)
  return { success: true }
})
export const getAboutHistory = createServerFn({ method: 'GET' }).validator(aboutPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const pageSize = 20
  const [rows, totals] = await Promise.all([
    db.select().from(aboutWorkHistory)
      .orderBy(desc(aboutWorkHistory.startMonth), asc(aboutWorkHistory.id))
      .limit(pageSize).offset(data.page * pageSize),
    db.select({ value: count() }).from(aboutWorkHistory),
  ])
  return { rows: await Promise.all(rows.map(historyRow)), total: totals[0]?.value ?? 0, page: data.page, pageSize }
})
export const getAboutExperience = createServerFn({ method: 'GET' }).validator(aboutId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.select().from(aboutWorkHistory).where(eq(aboutWorkHistory.id, data.id)).limit(1)
  return rows[0] ? historyRow(rows[0]) : null
})
export const saveAboutExperience = createServerFn({ method: 'POST' }).validator(historyInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { nextTimestamp } = await import('../db/index.server')
  const { db } = await requireAdmin()
  const fields = {
    title: data.fields.title,
    company: data.fields.company,
    startMonth: data.fields.start_month,
    endMonth: data.fields.end_month,
    skills: JSON.stringify(data.fields.skills),
  }
  try {
    if (data.identity) {
      const rows = await db.update(aboutWorkHistory)
        .set({ ...fields, updatedAt: nextTimestamp(data.identity.updated_at) })
        .where(and(eq(aboutWorkHistory.id, data.identity.id), eq(aboutWorkHistory.updatedAt, data.identity.updated_at)))
        .returning()
      if (!rows[0]) throw new Error(stale)
      return historyRow(rows[0])
    }
    const rows = await db.insert(aboutWorkHistory)
      .values({ id: crypto.randomUUID(), ...fields, updatedAt: nextTimestamp() })
      .returning()
    return historyRow(rows[0])
  } catch (error) {
    if (error instanceof Error && error.message === stale) throw error
    throw new Error('Unable to save about content.')
  }
})
export const deleteAboutExperience = createServerFn({ method: 'POST' }).validator(aboutIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.delete(aboutWorkHistory)
    .where(and(eq(aboutWorkHistory.id, data.id), eq(aboutWorkHistory.updatedAt, data.updated_at)))
    .returning({ id: aboutWorkHistory.id })
  if (!rows[0]) throw new Error(stale)
  return { success: true }
})

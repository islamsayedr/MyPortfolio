import { createServerFn } from '@tanstack/react-start'
import { and, asc, count, eq } from 'drizzle-orm'
import { workProjects } from '../db/schema'
import { workRowFromRecord } from './types'
import { reorderWorkInput, workId, workIdentity, workInput, workPage } from './validation'

const listColumns = {
  id: workProjects.id,
  slug: workProjects.slug,
  title: workProjects.title,
  description: workProjects.description,
  presentation: workProjects.presentation,
  imageUrl: workProjects.imageUrl,
  imageAlt: workProjects.imageAlt,
  tags: workProjects.tags,
  published: workProjects.published,
  sortOrder: workProjects.sortOrder,
  createdAt: workProjects.createdAt,
  updatedAt: workProjects.updatedAt,
}

export const getAdminWork = createServerFn({ method: 'GET' }).validator(workPage).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const pageSize = 20
  try {
    const [rows, totals] = await Promise.all([
      db.select(listColumns).from(workProjects)
        .orderBy(asc(workProjects.sortOrder), asc(workProjects.createdAt), asc(workProjects.id))
        .limit(pageSize).offset(data.page * pageSize),
      db.select({ value: count() }).from(workProjects),
    ])
    return { projects: rows.map(workRowFromRecord), total: totals[0]?.value ?? 0, page: data.page, pageSize, failed: false }
  } catch {
    return { projects: [], total: 0, page: data.page, pageSize, failed: true }
  }
})

export const getAdminProject = createServerFn({ method: 'GET' }).validator(workId).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.select().from(workProjects).where(eq(workProjects.id, data)).limit(1)
  return rows[0] ? workRowFromRecord(rows[0]) : null
})

export const saveWork = createServerFn({ method: 'POST' }).validator(workInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { nextTimestamp } = await import('../db/index.server')
  const { db } = await requireAdmin()
  const fields = {
    title: data.fields.title,
    description: data.fields.description,
    presentation: data.fields.presentation,
    imageUrl: data.fields.image_url,
    imageAlt: data.fields.image_alt,
    tags: JSON.stringify(data.fields.tags),
    published: data.fields.published,
    sortOrder: data.fields.sort_order,
  }
  try {
    if (data.identity) {
      const rows = await db.update(workProjects)
        .set({ ...fields, updatedAt: nextTimestamp(data.identity.updated_at) })
        .where(and(eq(workProjects.id, data.identity.id), eq(workProjects.updatedAt, data.identity.updated_at)))
        .returning()
      if (!rows[0]) throw new Error('This project changed or was deleted. Reload before editing.')
      return workRowFromRecord(rows[0])
    }
    const now = nextTimestamp()
    const rows = await db.insert(workProjects)
      .values({ id: crypto.randomUUID(), slug: null, ...fields, createdAt: now, updatedAt: now })
      .returning()
    return workRowFromRecord(rows[0])
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('This project changed')) throw error
    throw new Error('Unable to save this project.')
  }
})

export const reorderWork = createServerFn({ method: 'POST' }).validator(reorderWorkInput).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  // Mirror the old Postgres RPC: the requested page must still be the same
  // set of rows at the same versions, then ranks normalize across all rows
  // so duplicate/manual sort values cannot displace another page.
  const all = await db.select({ id: workProjects.id, sortOrder: workProjects.sortOrder, updatedAt: workProjects.updatedAt })
    .from(workProjects)
    .orderBy(asc(workProjects.sortOrder), asc(workProjects.createdAt), asc(workProjects.id))
  const start = data.page * 20
  const currentPage = all.slice(start, start + 20)
  const requested = new Map(data.projects.map(project => [project.id, project.updated_at]))
  const stale = currentPage.length !== data.projects.length
    || currentPage.some(row => requested.get(row.id) !== row.updatedAt)
  if (stale) throw new Error('Project list changed. Reload before reordering.')
  const reorderedIds = [
    ...all.slice(0, start).map(row => row.id),
    ...data.projects.map(project => project.id),
    ...all.slice(start + data.projects.length).map(row => row.id),
  ]
  const byId = new Map(all.map(row => [row.id, row]))
  const updates = reorderedIds
    .map((id, position) => ({ id, position, current: byId.get(id)!.sortOrder }))
    .filter(({ position, current }) => position !== current)
  if (updates.length) {
    const statements = updates.map(({ id, position }) =>
      db.update(workProjects).set({ sortOrder: position }).where(eq(workProjects.id, id)))
    await db.batch(statements as unknown as Parameters<typeof db.batch>[0])
  }
  return { success: true }
})

export const deleteWork = createServerFn({ method: 'POST' }).validator(workIdentity).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { db } = await requireAdmin()
  const rows = await db.delete(workProjects)
    .where(and(eq(workProjects.id, data.id), eq(workProjects.updatedAt, data.updated_at)))
    .returning({ id: workProjects.id })
  if (!rows[0]) throw new Error('This project changed or was deleted. Reload before editing.')
  return { success: true }
})

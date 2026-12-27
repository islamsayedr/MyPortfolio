import { and, asc, eq } from 'drizzle-orm'
import { getDb } from '../db/index.server'
import { workProjects } from '../db/schema'
import { seedLegacyIds } from './seed'
import { projectFromRow, workRowFromRecord, type Project } from './types'

// Public reads come from D1 and only ever expose published projects;
// the admin session is never consulted here.
export async function readPublishedWork(id?: string): Promise<{ projects: Project[]; unavailable: boolean }> {
  try {
    const db = getDb()
    const rows = await db.select().from(workProjects)
      .where(id ? and(eq(workProjects.published, true), eq(workProjects.id, id)) : eq(workProjects.published, true))
      .orderBy(asc(workProjects.sortOrder), asc(workProjects.createdAt), asc(workProjects.id))
    return { projects: rows.map(row => projectFromRow(workRowFromRecord(row))), unavailable: false }
  } catch {
    return { projects: [], unavailable: true }
  }
}

// Legacy aliases are read-only and resolved against published rows only.
// Never redirect to a visitor-supplied URL or reveal a private draft's UUID.
export async function readLegacyProjectId(key: string): Promise<{ id: string | null; unavailable: boolean }> {
  const legacyKey = Object.entries(seedLegacyIds).find(([, id]) => id === key)?.[0] ?? key
  try {
    const rows = await getDb().select({ id: workProjects.id }).from(workProjects)
      .where(and(eq(workProjects.published, true), eq(workProjects.slug, legacyKey)))
      .limit(1)
    return { id: rows[0]?.id ?? null, unavailable: false }
  } catch {
    return { id: null, unavailable: true }
  }
}

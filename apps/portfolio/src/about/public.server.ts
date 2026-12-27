import { asc, desc, eq } from 'drizzle-orm'
import { getDb, parseJsonArray } from '../db/index.server'
import { aboutProfile, aboutSkills, aboutWorkHistory } from '../db/schema'
import { aboutContentFromRows } from './content'
import type { AboutContent } from './types'

export async function readAbout(): Promise<AboutContent> {
  try {
    const db = getDb()
    const [profile, skills, history] = await Promise.all([
      db.select({ brief: aboutProfile.brief }).from(aboutProfile).where(eq(aboutProfile.id, 1)).limit(1),
      db.select({ name: aboutSkills.name }).from(aboutSkills)
        .orderBy(asc(aboutSkills.sortOrder), asc(aboutSkills.name), asc(aboutSkills.id)),
      db.select().from(aboutWorkHistory)
        .orderBy(desc(aboutWorkHistory.startMonth), asc(aboutWorkHistory.id)),
    ])
    return aboutContentFromRows(
      profile[0]?.brief ?? '',
      skills.map(row => row.name),
      history.map(row => ({
        id: row.id,
        title: row.title,
        company: row.company,
        start_month: row.startMonth,
        end_month: row.endMonth,
        skills: parseJsonArray(row.skills),
        updated_at: row.updatedAt,
      })),
    )
  } catch {
    return { brief: '', skills: [], history: [], unavailable: true }
  }
}

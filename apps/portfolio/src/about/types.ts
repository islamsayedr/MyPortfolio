import type { Experience } from '../experience-timeline'

export type BriefRow = { id: boolean; brief: string; updated_at: string }
export type SkillFields = { name: string; sort_order: number }
export type SkillRow = SkillFields & { id: string; updated_at: string }
export type HistoryFields = { title: string; company: string; start_month: string; end_month: string | null; skills: string[] }
export type HistoryRow = HistoryFields & { id: string; updated_at: string }
export type AboutContent = { brief: string; skills: string[]; history: Experience[]; unavailable: boolean }

export function experienceFromRow(row: HistoryRow): Experience {
  return { id: row.id, title: row.title, company: row.company, start: row.start_month.slice(0, 7), end: row.end_month?.slice(0, 7) ?? null, current: row.end_month === null, skills: row.skills }
}

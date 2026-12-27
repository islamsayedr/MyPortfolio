import { seedBrief, seedHistory, seedSkills } from './seed'
import { experienceFromRow, type AboutContent, type HistoryRow } from './types'

export function aboutSeedContent(): AboutContent {
  return { brief: seedBrief, skills: seedSkills, history: seedHistory, unavailable: false }
}

export function aboutContentFromRows(
  brief: string,
  skillNames: string[],
  history: HistoryRow[],
): AboutContent {
  return { brief, skills: skillNames, history: history.map(experienceFromRow), unavailable: false }
}

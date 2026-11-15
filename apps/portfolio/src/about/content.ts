import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../auth/database'
import { seedBrief, seedHistory, seedSkills } from './seed'
import { experienceFromRow, type AboutContent } from './types'

export function aboutSeedContent(): AboutContent {
  return { brief: seedBrief, skills: seedSkills, history: seedHistory, unavailable: false }
}

export async function fetchAboutContent(client: SupabaseClient<Database>): Promise<AboutContent> {
  try {
    const [profile, skills, history] = await Promise.all([
      client.from('about_profile').select('brief').eq('id', true).maybeSingle(),
      client.from('about_skills').select('name').order('sort_order').order('name').order('id'),
      client.from('about_work_history').select('*').order('start_month', { ascending: false }).order('id'),
    ])
    const errors = [profile.error, skills.error, history.error].filter(Boolean)
    // Missing tables are a pre-migration setup; successful empty tables never
    // resurrect content an administrator deliberately removed.
    if (errors.length && errors.every(error => error?.code === 'PGRST205' || error?.code === '42P01')) return aboutSeedContent()
    if (errors.length) return { brief: '', skills: [], history: [], unavailable: true }
    return { brief: profile.data?.brief ?? '', skills: (skills.data ?? []).map(row => row.name), history: (history.data ?? []).map(experienceFromRow), unavailable: false }
  } catch { return { brief: '', skills: [], history: [], unavailable: true } }
}

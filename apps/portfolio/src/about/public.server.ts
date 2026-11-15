import { createClient } from '@supabase/supabase-js'
import { getBindings } from '../server/environment.server'
import type { Database } from '../auth/database'
import { aboutSeedContent, fetchAboutContent } from './content'
import type { AboutContent } from './types'

export async function readAbout(): Promise<AboutContent> {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = getBindings()
  if (!url || !key) return aboutSeedContent()
  try {
    const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
    return await fetchAboutContent(client)
  } catch { return { brief: '', skills: [], history: [], unavailable: true } }
}

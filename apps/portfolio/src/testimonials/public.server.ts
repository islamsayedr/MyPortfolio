import { createClient } from '@supabase/supabase-js'
import { getBindings } from '../server/environment.server'
import type { Database } from '../auth/database'
import { fetchPublishedTestimonials, testimonialSeedPage } from './content'

// Never forward an administrator's session to public pages: only published
// testimonials may be visible, even when browsing while signed in.
export async function readTestimonials(page = 0, pageSize = 20) {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = getBindings()
  if (!url || !key) return testimonialSeedPage(page, pageSize)
  try {
    const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
    return await fetchPublishedTestimonials(client, page, pageSize)
  } catch { return { testimonials: [], total: 0, page, pageSize, unavailable: true } }
}

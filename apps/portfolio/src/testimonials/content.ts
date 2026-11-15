import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../auth/database'
import { seedTestimonials } from './seed'
import { TESTIMONIAL_PUBLIC_COLUMNS, type PublicTestimonialPage } from './types'

export function testimonialSeedPage(page = 0, pageSize = 20): PublicTestimonialPage {
  return { testimonials: seedTestimonials.slice(page * pageSize, (page + 1) * pageSize), total: seedTestimonials.length, page, pageSize, unavailable: false }
}
export async function fetchPublishedTestimonials(client: SupabaseClient<Database>, page = 0, pageSize = 20): Promise<PublicTestimonialPage> {
  try {
    const { data, count, error } = await client.from('testimonials').select(TESTIMONIAL_PUBLIC_COLUMNS, { count: 'exact' })
      .eq('published', true).order('sort_order').order('created_at').order('id')
      .range(page * pageSize, (page + 1) * pageSize - 1)
    if (error?.code === 'PGRST205' || error?.code === '42P01') return testimonialSeedPage(page, pageSize)
    if (error) return { testimonials: [], total: 0, page, pageSize, unavailable: true }
    return { testimonials: data ?? [], total: count ?? 0, page, pageSize, unavailable: false }
  } catch { return { testimonials: [], total: 0, page, pageSize, unavailable: true } }
}

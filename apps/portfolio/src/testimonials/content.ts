import { seedTestimonials } from './seed'
import type { PublicTestimonialPage } from './types'

export function testimonialSeedPage(page = 0, pageSize = 20): PublicTestimonialPage {
  return { testimonials: seedTestimonials.slice(page * pageSize, (page + 1) * pageSize), total: seedTestimonials.length, page, pageSize, unavailable: false }
}

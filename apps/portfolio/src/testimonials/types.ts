export type TestimonialFields = {
  comment: string
  reviewer_name: string
  reviewer_title: string
  country: string
  published: boolean
  sort_order: number
}
export type TestimonialRow = TestimonialFields & { id: string; created_at: string; updated_at: string }
export type PublicTestimonial = Pick<TestimonialRow, 'id' | 'comment' | 'reviewer_name' | 'reviewer_title' | 'country'>
export const TESTIMONIAL_PUBLIC_COLUMNS = 'id,comment,reviewer_name,reviewer_title,country' as const
export type PublicTestimonialPage = { testimonials: PublicTestimonial[]; total: number; page: number; pageSize: number; unavailable: boolean }

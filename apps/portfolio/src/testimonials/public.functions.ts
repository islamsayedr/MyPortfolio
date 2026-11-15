import { createServerFn } from '@tanstack/react-start'
import { testimonialPage } from './validation'

export const getFeaturedTestimonials = createServerFn({ method: 'GET' }).handler(async () => {
  const { readTestimonials } = await import('./public.server')
  return readTestimonials(0, 3)
})
export const getPublicTestimonials = createServerFn({ method: 'GET' }).validator(testimonialPage).handler(async ({ data }) => {
  const { readTestimonials } = await import('./public.server')
  return readTestimonials(data.page)
})

import { createFileRoute } from '@tanstack/react-router'
import { TestimonialEditor } from '../testimonials/editor'

export const Route = createFileRoute('/dashboard/testimonials/new')({
  staticData: { breadcrumb: 'New testimonial' },
  component: () => <TestimonialEditor initial={null} />,
})

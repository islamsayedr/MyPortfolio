import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/testimonials')({
  staticData: { breadcrumb: 'Testimonials' },
  component: Outlet,
})

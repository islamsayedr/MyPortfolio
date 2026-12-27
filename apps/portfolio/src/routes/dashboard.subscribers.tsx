import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/subscribers')({
  staticData: { breadcrumb: 'Subscribers' },
  component: Outlet,
})

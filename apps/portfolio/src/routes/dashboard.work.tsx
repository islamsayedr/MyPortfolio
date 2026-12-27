import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/work')({
  staticData: { breadcrumb: 'Work' },
  component: Outlet,
})

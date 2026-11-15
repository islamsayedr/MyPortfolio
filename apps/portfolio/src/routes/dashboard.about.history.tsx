import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/about/history')({
  staticData: { breadcrumb: 'Work history' },
  component: Outlet,
})

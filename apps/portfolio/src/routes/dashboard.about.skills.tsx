import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/about/skills')({
  staticData: { breadcrumb: 'Skills & tools' },
  component: Outlet,
})

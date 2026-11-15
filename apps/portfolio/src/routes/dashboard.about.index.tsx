import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/about/')({
  beforeLoad: () => { throw redirect({ to: '/dashboard/about/brief' }) },
})

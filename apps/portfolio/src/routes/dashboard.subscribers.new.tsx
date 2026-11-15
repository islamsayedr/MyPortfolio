import { createFileRoute } from '@tanstack/react-router'
import { SubscriberEditor } from '../newsletter/editor'

export const Route = createFileRoute('/dashboard/subscribers/new')({
  staticData: { breadcrumb: 'New subscriber' },
  component: () => <SubscriberEditor initial={null} />,
})

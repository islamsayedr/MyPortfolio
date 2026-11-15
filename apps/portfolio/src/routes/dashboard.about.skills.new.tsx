import { createFileRoute } from '@tanstack/react-router'
import { SkillEditor } from '../about/editors'

export const Route = createFileRoute('/dashboard/about/skills/new')({
  staticData: { breadcrumb: 'New skill' },
  component: () => <SkillEditor initial={null} />,
})

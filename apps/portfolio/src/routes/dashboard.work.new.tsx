import { createFileRoute } from '@tanstack/react-router'
import { WorkEditorPage } from '../work/editor-page'

export const Route = createFileRoute('/dashboard/work/new')({
  staticData: { breadcrumb: 'New project' },
  component: () => <WorkEditorPage initial={null} />,
})

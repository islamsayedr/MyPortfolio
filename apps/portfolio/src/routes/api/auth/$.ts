import { createFileRoute } from '@tanstack/react-router'

async function handler({ request }: { request: Request }) {
  const { createAuth } = await import('../../../auth/auth.server')
  return createAuth().handler(request)
}

export const Route = createFileRoute('/api/auth/$')({
  server: { handlers: { GET: handler, POST: handler } },
})

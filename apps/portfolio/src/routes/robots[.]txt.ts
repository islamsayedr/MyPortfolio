import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: async () => {
        const { getBindings } = await import('../server/environment.server')
        const { getSites } = await import('../server/hosts')
        const origin = getSites(getBindings(), 'https://xlancer.dev/').publicUrl.origin
        const body = [
          'User-agent: *',
          'Allow: /',
          'Disallow: /dashboard',
          'Disallow: /login',
          'Disallow: /api/',
          '',
          `Sitemap: ${origin}/sitemap.xml`,
          '',
        ].join('\n')
        return new Response(body, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})

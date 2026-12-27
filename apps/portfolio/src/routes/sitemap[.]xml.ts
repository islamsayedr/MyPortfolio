import { createFileRoute } from '@tanstack/react-router'

const STATIC_PATHS = ['/', '/work', '/about', '/reviews', '/for-designers']

const escapeXml = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const { getBindings } = await import('../server/environment.server')
        const { getSites } = await import('../server/hosts')
        const { readPublishedWork } = await import('../work/public.server')
        const origin = getSites(getBindings(), 'https://xlancer.dev/').publicUrl.origin
        const { projects } = await readPublishedWork()
        const urls = [
          ...STATIC_PATHS.map(path => `${origin}${path}`),
          ...projects.map(project => `${origin}/work/${project.id}`),
        ]
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${escapeXml(url)}</loc></url>`).join('\n')}\n</urlset>\n`
        return new Response(body, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})

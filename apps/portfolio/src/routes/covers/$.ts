import { createFileRoute } from '@tanstack/react-router'

// Work covers live in the R2 bucket `xlancer-covers` and are served from the
// site's own origin, so no extra DNS or public bucket domain is needed.
// Keys are unguessable UUID filenames; objects are immutable (never
// overwritten), hence the year-long immutable cache.
export const Route = createFileRoute('/covers/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = params._splat ?? ''
        if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(key)) return new Response('Not found', { status: 404 })
        const { getBindings } = await import('../../server/environment.server')
        const object = await getBindings().COVERS.get(key)
        if (!object) return new Response('Not found', { status: 404 })
        const headers = new Headers()
        object.writeHttpMetadata(headers)
        headers.set('Cache-Control', 'public, max-age=31536000, immutable')
        if (object.httpEtag) headers.set('ETag', object.httpEtag)
        return new Response(object.body, { headers })
      },
    },
  },
})

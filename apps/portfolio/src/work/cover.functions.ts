import { createServerFn } from '@tanstack/react-start'
import { validateCoverFile } from './cover-file'

export const uploadWorkCover = createServerFn({ method: 'POST' }).validator((data: FormData) => {
  if (!(data instanceof FormData)) throw new Error('Invalid cover upload.')
  return data
}).handler(async ({ data }) => {
  const { requireAdmin } = await import('../auth/session.server')
  const { getBindings } = await import('../server/environment.server')
  await requireAdmin()
  const files = data.getAll('file')
  if (files.length !== 1 || !(files[0] instanceof File)) throw new Error('Choose one cover image to upload.')
  const file = files[0]
  const { mime, extension } = await validateCoverFile(file)
  // Never trust the original filename or accept a caller-supplied
  // destination. Covers are immutable UUID objects in R2, served from
  // this site's own /covers/ route.
  const key = `${crypto.randomUUID()}.${extension}`
  try {
    await getBindings().COVERS.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: mime, cacheControl: 'public, max-age=31536000, immutable' },
    })
  } catch {
    throw new Error('Unable to upload the cover. Please try again.')
  }
  return { url: `/covers/${key}` }
})

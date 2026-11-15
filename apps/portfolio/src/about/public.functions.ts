import { createServerFn } from '@tanstack/react-start'

export const getAbout = createServerFn({ method: 'GET' }).handler(async () => {
  const { readAbout } = await import('./public.server')
  return readAbout()
})

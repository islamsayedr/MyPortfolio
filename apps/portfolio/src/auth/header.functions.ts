import { createServerFn } from '@tanstack/react-start'

// Public-header state contains only a verified boolean and a safe destination.
export const getHeaderAccount = createServerFn({ method: 'GET' })
  .validator((data: { checkSession: boolean }) => {
    if (!data || typeof data.checkSession !== 'boolean') throw new Error('Invalid request.')
    return { checkSession: data.checkSession }
  })
  .handler(async ({ data }) => {
    const { getRequest, setResponseHeader } = await import('@tanstack/react-start/server')
    const { getBindings } = await import('../server/environment.server')
    const { getSites, isDashboardOrigin } = await import('../server/hosts')
    setResponseHeader('Cache-Control', 'private, no-store')
    const request = getRequest()
    const sites = getSites(getBindings(), request.url)
    let signedIn = false
    // Dashboard/login loaders verify their own sessions.
    if (data.checkSession && isDashboardOrigin(request.url, sites)) {
      try {
        const { adminEmail, createAuth } = await import('./auth.server')
        const session = await createAuth().api.getSession({ headers: request.headers })
        signedIn = Boolean(session) && session!.user.email.toLowerCase() === adminEmail()
      } catch {
        // A backend outage must not make the public portfolio unavailable.
      }
    }
    return { signedIn, href: new URL(signedIn ? '/dashboard' : '/login', sites.publicUrl).href }
  })

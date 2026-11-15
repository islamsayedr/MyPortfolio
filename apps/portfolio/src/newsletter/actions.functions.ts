import { createServerFn } from '@tanstack/react-start'
import { subscriptionInput } from './validation'
import { subscriptionError } from './subscription'

export const subscribe = createServerFn({ method: 'POST' }).validator(subscriptionInput).handler(async ({ data }) => {
  const { createClient } = await import('@supabase/supabase-js')
  const { getBindings } = await import('../server/environment.server')
  const { setResponseHeader } = await import('@tanstack/react-start/server')
  const { saveSubscription } = await import('./subscription')
  setResponseHeader('Cache-Control', 'private, no-store')
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = getBindings()
  if (!url || !key) throw new Error(subscriptionError)
  try {
    // Newsletter intake is anonymous even when the visitor has an auth session.
    // No privileged key or user cookies are needed.
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
    return await saveSubscription(client, data.email)
  } catch {
    throw new Error(subscriptionError)
  }
})

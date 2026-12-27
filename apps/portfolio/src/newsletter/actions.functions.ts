import { createServerFn } from '@tanstack/react-start'
import { subscriptionInput } from './validation'
import { subscriptionError } from './subscription'

export const subscribe = createServerFn({ method: 'POST' }).validator(subscriptionInput).handler(async ({ data }) => {
  const { setResponseHeader } = await import('@tanstack/react-start/server')
  const { getDb, nextTimestamp } = await import('../db/index.server')
  const { subscribers } = await import('../db/schema')
  const { saveSubscription } = await import('./subscription')
  setResponseHeader('Cache-Control', 'private, no-store')
  try {
    return await saveSubscription(async email => {
      await getDb().insert(subscribers)
        .values({ email, createdAt: nextTimestamp() })
        .onConflictDoNothing({ target: subscribers.email })
    }, data.email)
  } catch {
    throw new Error(subscriptionError)
  }
})

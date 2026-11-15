import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../auth/database'

export const subscriptionError = 'Unable to subscribe right now. Please try again.'

export async function saveSubscription(client: SupabaseClient<Database>, email: string) {
  // No select/upsert: the public role is deliberately insert-only.
  const { error } = await client.from('subscribers').insert({ email })
  // Repeated submissions have the same result and never overwrite an address.
  if (error && error.code !== '23505') throw new Error(subscriptionError)
  return { success: true }
}

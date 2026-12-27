import { drizzle } from 'drizzle-orm/d1'
import { getBindings } from '../server/environment.server'
import { schema } from './schema'

export function getDb() {
  return drizzle(getBindings().DB, { schema })
}

export type Db = ReturnType<typeof getDb>

// ISO-8601 timestamp for app rows. Optimistic-concurrency versions must
// change on every save, so never reuse the previous row's timestamp.
export function nextTimestamp(previous?: string): string {
  const now = Date.now()
  const floor = previous ? Date.parse(previous) : 0
  return new Date(Math.max(now, floor + 1)).toISOString()
}

export function parseJsonArray(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

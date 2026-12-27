import { env } from 'cloudflare:workers'
import { getRequest, setResponseHeader } from '@tanstack/react-start/server'
import type { drizzle } from 'drizzle-orm/d1'
import { getSites, isDashboardOrigin, type SiteBindings } from './hosts'

export type D1Binding = Parameters<typeof drizzle>[0]

// Minimal R2 bucket surface this app uses (avoids a workers-types dependency).
export type CoversBucket = {
  put: (key: string, value: ArrayBuffer, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }) => Promise<unknown>
  get: (key: string) => Promise<{
    body: ReadableStream
    httpEtag?: string
    writeHttpMetadata: (headers: Headers) => void
  } | null>
}

export type AppBindings = SiteBindings & {
  DB: D1Binding
  COVERS: CoversBucket
  ADMIN_EMAIL?: string
  GA_MEASUREMENT_ID?: string
  BETTER_AUTH_SECRET?: string
  BETTER_AUTH_URL?: string
}

export function getBindings(): AppBindings {
  return env as AppBindings
}

export function dashboardRequest() {
  setResponseHeader('Cache-Control', 'private, no-store')
  setResponseHeader('Vary', 'Cookie')
  const sites = getSites(getBindings(), getRequest().url)
  if (!isDashboardOrigin(getRequest().url, sites)) throw new Error('Account requests must use the primary site origin.')
  return sites
}

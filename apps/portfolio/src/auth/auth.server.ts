import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { getDb } from '../db/index.server'
import { schema } from '../db/schema'
import { getBindings, type AppBindings } from '../server/environment.server'

// Single-admin portfolio auth, mirroring tomor: Better Auth email/password
// on D1 via Drizzle, constructed per request from Worker bindings.
// Public sign-up is disabled; the admin account is created once with
// scripts/seed-admin.mjs (see docs/dashboard.md).
export function createAuth(bindings: AppBindings = getBindings()) {
  return betterAuth({
    database: drizzleAdapter(getDb(), { provider: 'sqlite', schema }),
    secret: bindings.BETTER_AUTH_SECRET,
    baseURL: bindings.BETTER_AUTH_URL || bindings.PUBLIC_SITE_URL || 'https://xlancer.dev',
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
    },
  })
}

export function adminEmail(bindings: AppBindings = getBindings()): string {
  return (bindings.ADMIN_EMAIL || 'islamsayedr@gmail.com').toLowerCase()
}

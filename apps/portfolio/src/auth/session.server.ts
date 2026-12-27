import { getRequest } from '@tanstack/react-start/server'
import { getDb } from '../db/index.server'
import { dashboardRequest } from '../server/environment.server'
import { adminEmail, createAuth } from './auth.server'
import type { DashboardSession, DashboardUser } from './types'

// The dashboard has exactly one account: the admin. A valid Better Auth
// session whose email matches ADMIN_EMAIL is the whole authorization model;
// sign-up is disabled, so no other account can be created through the app.
export async function verifiedAccount() {
  dashboardRequest()
  const auth = createAuth()
  const session = await auth.api.getSession({ headers: getRequest().headers })
  if (!session || session.user.email.toLowerCase() !== adminEmail()) return { db: getDb(), user: null }
  const user: DashboardUser = {
    id: session.user.id,
    email: session.user.email,
    displayName: session.user.name,
    createdAt: new Date(session.user.createdAt).toISOString(),
  }
  return { db: getDb(), user }
}

export async function dashboardSession(): Promise<DashboardSession> {
  const sites = dashboardRequest()
  const { user } = await verifiedAccount()
  return { publicUrl: sites.publicUrl.origin, dashboardUrl: sites.dashboardUrl.href, user }
}

export async function requireAdmin() {
  const account = await verifiedAccount()
  if (!account.user) throw new Error('Please sign in to continue.')
  return { db: account.db, user: account.user }
}

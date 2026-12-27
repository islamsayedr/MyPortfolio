// Raw-fetch Better Auth client (same pattern as tomor): the auth API route
// at /api/auth/$ owns cookies; the UI only needs ok/not-ok.
export async function authPost(path: string, body: unknown): Promise<boolean> {
  try {
    const response = await fetch(`/api/auth/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    return response.ok
  } catch {
    return false
  }
}

export const signInWithEmail = (email: string, password: string) =>
  authPost('sign-in/email', { email, password })

export const signOut = () => authPost('sign-out', {})

export const changePassword = (currentPassword: string, newPassword: string) =>
  authPost('change-password', { currentPassword, newPassword, revokeOtherSessions: true })

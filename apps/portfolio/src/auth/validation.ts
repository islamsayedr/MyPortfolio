function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid request.')
  return input as Record<string, unknown>
}

export function credentials(input: unknown) {
  const value = record(input)
  if (typeof value.email !== 'string' || value.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())) throw new Error('Enter a valid email address.')
  if (typeof value.password !== 'string' || value.password.length < 1 || value.password.length > 256) throw new Error('Enter a valid password.')
  return { email: value.email.trim(), password: value.password }
}

export function profileInput(input: unknown) {
  const value = record(input)
  if (typeof value.displayName !== 'string' || !value.displayName.trim() || value.displayName.trim().length > 120) throw new Error('Name must contain 1 to 120 characters.')
  return { displayName: value.displayName.trim() }
}

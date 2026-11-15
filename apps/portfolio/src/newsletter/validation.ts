export function subscriptionInput(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Enter a valid email address.')
  const { email } = input as Record<string, unknown>
  if (typeof email !== 'string') throw new Error('Enter a valid email address.')
  const normalized = email.trim().toLowerCase()
  if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error('Enter a valid email address.')
  return { email: normalized }
}

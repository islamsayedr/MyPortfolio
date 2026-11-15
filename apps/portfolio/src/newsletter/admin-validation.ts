import { subscriptionInput } from './validation'

function record(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid subscriber request.')
  return input as Record<string, unknown>
}

export function subscriberId(input: unknown) {
  const { id } = record(input)
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) throw new Error('Invalid subscriber.')
  return { id }
}

export function subscriberIdentity(input: unknown) {
  const value = record(input)
  return { ...subscriberId(value), expectedEmail: subscriptionInput({ email: value.expectedEmail }).email }
}

export function subscriberInput(input: unknown) {
  const value = record(input)
  const identity = value.id === undefined ? null : subscriberIdentity(value)
  return { identity, ...subscriptionInput(value) }
}

export function subscriberPage(input: unknown) {
  const value = record(input)
  const page = value.page ?? 0
  const q = value.q ?? ''
  if (typeof page !== 'number' || !Number.isInteger(page) || page < 0 || page > 10000) throw new Error('Invalid page.')
  if (typeof q !== 'string' || q.trim().length > 254) throw new Error('Invalid subscriber search.')
  return { page, q: q.trim() }
}

export function subscriberSearch(input: { page?: unknown; q?: unknown }) {
  const page = Number(input.page ?? 0)
  return {
    page: Number.isInteger(page) && page >= 0 && page <= 10000 ? page : 0,
    q: typeof input.q === 'string' ? input.q.trim().slice(0, 254) : '',
  }
}

// Search treats SQL wildcard characters literally, not as broad match patterns.
export function emailSearchPattern(q: string) {
  return '%' + q.replace(/[\\%_]/g, '\\$&') + '%'
}

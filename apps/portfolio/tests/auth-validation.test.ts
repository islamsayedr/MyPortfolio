import assert from 'node:assert/strict'
import test from 'node:test'
import { credentials, profileInput } from '../src/auth/validation'

// Single-admin Better Auth setup: no public registration, roles or user
// management inputs exist anymore, only sign-in credentials and the
// display-name profile edit.
test('credentials normalize email without changing passwords', () => {
  assert.deepEqual(credentials({ email: ' test@example.com ', password: ' pass ' }), { email: 'test@example.com', password: ' pass ' })
  for (const value of [null, {}, { email: 'invalid', password: 'x' }, { email: 'a@b.c', password: '' }]) assert.throws(() => credentials(value))
})
test('credentials reject unbounded email and password values', () => {
  assert.throws(() => credentials({ email: 'x'.repeat(250) + '@a.co', password: 'x' }))
  assert.throws(() => credentials({ email: 'a@b.co', password: 'x'.repeat(257) }))
  assert.throws(() => credentials({ email: 42, password: 'x' }))
  assert.throws(() => credentials({ email: 'a@b.co', password: 42 }))
})
test('profile edits whitelist display name, never role, email or user ID', () => {
  assert.deepEqual(profileInput({ displayName: ' Test ', role: 'admin', email: 'other@test.com', id: 'other' }), { displayName: 'Test' })
  for (const displayName of ['', ' ', 'x'.repeat(121), 123]) assert.throws(() => profileInput({ displayName }))
})

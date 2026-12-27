import assert from 'node:assert/strict'
import test from 'node:test'
import { emailSearchPattern, subscriberId, subscriberIdentity, subscriberInput, subscriberPage, subscriberSearch } from '../src/newsletter/admin-validation'

// Subscriber access control used to be Postgres RLS; on D1 it is enforced by
// the admin server functions, so only the input validation is covered here
// (schema constraints live in database.test.ts).
test('subscriber management input is bounded and only permits email edits', () => {
  assert.deepEqual(subscriberInput({ email: ' New@Example.com ', role: 'admin', created_at: 'forged' }), { identity: null, email: 'new@example.com' })
  assert.deepEqual(subscriberInput({ id: 42, expectedEmail: 'old@example.com', email: ' NEW@example.com ' }), { identity: { id: 42, expectedEmail: 'old@example.com' }, email: 'new@example.com' })
  for (const id of [null, undefined, 0, -1, 1.5, '1', Number.MAX_SAFE_INTEGER + 1]) assert.throws(() => subscriberId({ id }))
  assert.deepEqual(subscriberId({ id: 1 }), { id: 1 })
  assert.throws(() => subscriberInput({ id: 1, email: 'new@example.com' }))
  assert.throws(() => subscriberIdentity({ id: 1, expectedEmail: 'invalid' }))
  assert.deepEqual(subscriberPage({}), { page: 0, q: '' })
  assert.deepEqual(subscriberPage({ page: 2, q: ' test ' }), { page: 2, q: 'test' })
  for (const page of [-1, 0.5, 10001, '1', NaN]) assert.throws(() => subscriberPage({ page }))
  assert.throws(() => subscriberPage({ q: 'a'.repeat(255) }))
  assert.throws(() => subscriberPage({ q: {} }))
  assert.deepEqual(subscriberSearch({ page: '2', q: ' test ' }), { page: 2, q: 'test' })
  assert.deepEqual(subscriberSearch({ page: 'bad', q: {} }), { page: 0, q: '' })
  assert.equal(emailSearchPattern('a_%\\b'), '%a\\_\\%\\\\b%')
})

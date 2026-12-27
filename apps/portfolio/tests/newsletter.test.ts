import assert from 'node:assert/strict'
import test from 'node:test'
import { subscriptionInput } from '../src/newsletter/validation'
import { saveSubscription } from '../src/newsletter/subscription'

test('newsletter input normalizes emails and drops extra fields', () => {
  assert.deepEqual(subscriptionInput({ email: ' Alice@Example.com ', id: 1, created_at: 'forged' }), { email: 'alice@example.com' })
  for (const value of [null, [], 'email', {}, { email: 1 }, { email: '' }, { email: 'bad' }, { email: 'a@@b.co' }, { email: 'a b@c.co' }, { email: 'x'.repeat(250) + '@a.co' }]) {
    assert.throws(() => subscriptionInput(value), /valid email/)
  }
})

test('saveSubscription inserts only the email and treats duplicates as success', async () => {
  // Fake insert-or-ignore store, mirroring the D1 subscribers intake.
  const stored = new Set<string>()
  const calls: string[] = []
  const insert = async (email: string) => { calls.push(email); stored.add(email) }
  assert.deepEqual(await saveSubscription(insert, 'alice@example.com'), { success: true })
  assert.deepEqual(await saveSubscription(insert, 'alice@example.com'), { success: true })
  assert.deepEqual(calls, ['alice@example.com', 'alice@example.com'])
  assert.deepEqual([...stored], ['alice@example.com'], 'a duplicate submission must not create a second row')
})

test('saveSubscription surfaces insert failures instead of reporting success', async () => {
  const failure = new Error('database unavailable')
  await assert.rejects(saveSubscription(async () => { throw failure }, 'alice@example.com'), failure)
})

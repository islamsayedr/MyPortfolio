import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { createClient } from '@supabase/supabase-js'
import { subscriptionInput } from '../src/newsletter/validation'
import { saveSubscription, subscriptionError } from '../src/newsletter/subscription'
import type { Database } from '../src/auth/database'

test('newsletter input normalizes emails and drops extra fields', () => {
  assert.deepEqual(subscriptionInput({ email: ' Alice@Example.com ', id: 1, created_at: 'forged' }), { email: 'alice@example.com' })
  for (const value of [null, [], 'email', {}, { email: 1 }, { email: '' }, { email: 'bad' }, { email: 'a@@b.co' }, { email: 'a b@c.co' }, { email: 'x'.repeat(250) + '@a.co' }]) {
    assert.throws(() => subscriptionInput(value), /valid email/)
  }
})

test('newsletter client inserts only email and treats duplicates as success', async () => {
  for (const code of [null, '23505', '42501', 'PGRST205']) {
    let calls = 0
    const client = createClient<Database>('https://example.supabase.co', 'publishable-test-key', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: async (input, init) => {
        calls++
        assert.equal(String(input), 'https://example.supabase.co/rest/v1/subscribers')
        assert.equal(init?.method, 'POST')
        assert.deepEqual(JSON.parse(String(init?.body)), { email: 'alice@example.com' })
        assert.doesNotMatch(new Headers(init?.headers).get('prefer') ?? '', /return=representation/)
        return code
          ? new Response(JSON.stringify({ code, message: 'database detail must not escape' }), { status: code === '23505' ? 409 : 403, headers: { 'Content-Type': 'application/json' } })
          : new Response(null, { status: 201 })
      } },
    })
    if (!code || code === '23505') assert.deepEqual(await saveSubscription(client, 'alice@example.com'), { success: true })
    else await assert.rejects(saveSubscription(client, 'alice@example.com'), { message: subscriptionError })
    assert.equal(calls, 1)
  }
})

test('subscriber migration permits intake but blocks public reads, edits and forged fields', async () => {
  const db = new PGlite()
  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
    await db.exec(await readFile(new URL('../supabase/migrations/20261115000526_newsletter_subscriberst.sql', import.meta.url), 'utf8'))
    await db.query("insert into public.subscriberst (email) values ('existing@example.com')")
    await db.exec(await readFile(new URL('../supabase/migrations/20261115000825_rename_newsletter_subscribers.sql', import.meta.url), 'utf8'))
    assert.equal((await db.query("select email from public.subscribers where email='existing@example.com'")).rows.length, 1, 'rename preserves existing subscriptions')
    assert.equal((await db.query("select to_regclass('public.subscriberst') as old_table")).rows[0].old_table, null)
    const rls = await db.query<{ relrowsecurity: boolean }>("select relrowsecurity from pg_class where oid='public.subscribers'::regclass")
    assert.equal(rls.rows[0].relrowsecurity, true)
    for (const role of ['anon', 'authenticated']) {
      await db.exec('set role ' + role)
      const email = role + '@example.com'
      await db.query('insert into public.subscribers (email) values ($1)', [email])
      await assert.rejects(db.query('insert into public.subscribers (email) values ($1)', [email]), /unique constraint/)
      await assert.rejects(db.query('select * from public.subscribers'), /permission denied/)
      await assert.rejects(db.query("update public.subscribers set email='stolen@example.com'"), /permission denied/)
      await assert.rejects(db.query('delete from public.subscribers'), /permission denied/)
      await assert.rejects(db.query("insert into public.subscribers (email,created_at) values ('forged@example.com',now())"), /permission denied/)
      for (const invalid of ['UPPER@example.com', ' padded@example.com ', 'no-at-sign', 'a@@b.co', 'a b@c.co', 'a@b', 'x'.repeat(250) + '@a.co']) {
        await assert.rejects(db.query('insert into public.subscribers (email) values ($1)', [invalid]), /check constraint/)
      }
      await db.exec('reset role')
    }
    const rows = await db.query<{ email: string; created_at: Date }>("select email,created_at from public.subscribers where email <> 'existing@example.com' order by id")
    assert.deepEqual(rows.rows.map(row => row.email), ['anon@example.com', 'authenticated@example.com'])
    assert.ok(rows.rows.every(row => row.created_at))
    // Defense in depth: RLS still hides rows if SELECT is accidentally granted.
    await db.exec('grant select on public.subscribers to anon, authenticated; set role anon')
    assert.equal((await db.query('select * from public.subscribers')).rows.length, 0)
    await db.exec('reset role; set role authenticated')
    assert.equal((await db.query('select * from public.subscribers')).rows.length, 0)
  } finally { await db.close() }
})

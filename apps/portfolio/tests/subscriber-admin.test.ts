import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { emailSearchPattern, subscriberId, subscriberIdentity, subscriberInput, subscriberPage, subscriberSearch } from '../src/newsletter/admin-validation'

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

test('subscriber admin policies protect email addresses and preserve public intake', async () => {
  const db = new PGlite()
  const admin = '20000000-0000-0000-0000-000000000001'
  const member = '20000000-0000-0000-0000-000000000002'
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema auth;
      create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz default now());
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
      grant execute on function auth.uid() to authenticated;
    `)
    for (const migration of ['202611100001_dashboard_accounts.sql', '20261115000526_newsletter_subscriberst.sql', '20261115000825_rename_newsletter_subscribers.sql', '20261115001757_subscriber_admin_management.sql']) {
      await db.exec(await readFile(new URL('../supabase/migrations/' + migration, import.meta.url), 'utf8'))
    }
    await db.query(`insert into auth.users(id,email,raw_user_meta_data) values ($1,'admin@example.com','{}'),($2,'member@example.com','{"role":"admin"}')`, [admin, member])
    await db.query("update public.user_roles set role='admin' where user_id=$1", [admin])
    await db.exec("set role anon; insert into public.subscribers(email) values ('public@example.com')")
    await assert.rejects(db.query('select * from public.subscribers'), /permission denied/)
    await assert.rejects(db.query("update public.subscribers set email='forged@example.com'"), /permission denied/)
    await assert.rejects(db.query('delete from public.subscribers'), /permission denied/)

    await db.exec(`reset role; set role authenticated; set request.jwt.claim.sub='${member}'`)
    await db.query("insert into public.subscribers(email) values ('member-subscription@example.com')")
    assert.equal((await db.query('select * from public.subscribers')).rows.length, 0, 'members must not see subscriber addresses, even with admin signup metadata')
    assert.equal((await db.query("update public.subscribers set email='forged@example.com' returning id")).rows.length, 0)
    assert.equal((await db.query('delete from public.subscribers returning id')).rows.length, 0)
    await assert.rejects(db.query("insert into public.subscribers(email,created_at) values ('forged@example.com',now())"), /permission denied/)

    await db.exec(`set request.jwt.claim.sub='${admin}'`)
    assert.equal((await db.query('select * from public.subscribers')).rows.length, 2)
    const added = (await db.query<{ id: number; created_at: Date }>("insert into public.subscribers(email) values ('new@example.com') returning id,created_at")).rows[0]
    const edited = await db.query<{ email: string; created_at: Date }>("update public.subscribers set email='edited@example.com' where id=$1 and email='new@example.com' returning email,created_at", [added.id])
    assert.equal(edited.rows[0].email, 'edited@example.com')
    assert.equal(edited.rows[0].created_at.toISOString(), added.created_at.toISOString())
    assert.equal((await db.query("update public.subscribers set email='stale@example.com' where id=$1 and email='new@example.com' returning id", [added.id])).rows.length, 0, 'stale edits must not overwrite changes')
    assert.equal((await db.query("delete from public.subscribers where id=$1 and email='new@example.com' returning id", [added.id])).rows.length, 0, 'stale delete must not remove a changed subscription')
    await assert.rejects(db.query("update public.subscribers set email='public@example.com' where id=$1", [added.id]), /unique constraint/)
    await assert.rejects(db.query('update public.subscribers set created_at=now() where id=$1', [added.id]), /permission denied/)
    await assert.rejects(db.query('update public.subscribers set id=DEFAULT where id=$1', [added.id]), /permission denied/)
    assert.equal((await db.query("delete from public.subscribers where id=$1 and email='edited@example.com' returning id", [added.id])).rows.length, 1)

    // An admin's old token must lose access as soon as their database role changes.
    await db.exec('reset role')
    await db.query("update public.user_roles set role='user' where user_id=$1", [admin])
    await db.exec(`set role authenticated; set request.jwt.claim.sub='${admin}'`)
    assert.equal((await db.query('select * from public.subscribers')).rows.length, 0)
    assert.equal((await db.query('delete from public.subscribers returning id')).rows.length, 0)
  } finally { await db.close() }
})

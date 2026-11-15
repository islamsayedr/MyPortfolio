import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../src/auth/database'
import { aboutIdentity, briefInput, historyInput, skillInput } from '../src/about/validation'
import { aboutSeedContent, fetchAboutContent } from '../src/about/content'
import { seedBrief, seedHistory, seedSkills } from '../src/about/seed'

const id = '40000000-0000-0000-0000-000000000001'
const version = '2026-11-15T00:00:00.123456+00:00'
const job = { title: 'Designer', company: 'Example', start: '2020-01', end: '2021-02', current: false, skills: ['Figma'] }

test('about inputs whitelist fields and validate ordering, versions, dates and skill bounds', () => {
  assert.deepEqual(briefInput({ brief: ' text ', updated_at: version, id: false }), { brief: 'text', updated_at: version })
  assert.equal(briefInput({ brief: '', updated_at: version }).brief, '')
  assert.throws(() => briefInput({ brief: 'a'.repeat(10001), updated_at: version }))
  assert.throws(() => briefInput({ brief: 'ok', updated_at: 'bad' }))
  assert.deepEqual(skillInput({ name: ' Figma ', sort_order: 2, role: 'admin' }), { identity: null, fields: { name: 'Figma', sort_order: 2 } })
  for (const sort_order of [-1, 1.5, '2', 100001, NaN]) assert.throws(() => skillInput({ name: 'Figma', sort_order }))
  assert.throws(() => skillInput({ name: ' ', sort_order: 0 }))
  assert.throws(() => skillInput({ name: 'a'.repeat(101), sort_order: 0 }))
  assert.throws(() => skillInput({ id, name: 'Figma', sort_order: 0 }))
  assert.throws(() => aboutIdentity({ id: 'bad', updated_at: version }))
  assert.deepEqual(historyInput({ ...job, id, updated_at: version, role: 'admin' }), { identity: { id, updated_at: version }, fields: { title: 'Designer', company: 'Example', start_month: '2020-01-01', end_month: '2021-02-01', skills: ['Figma'] } })
  assert.equal(historyInput({ ...job, current: true, end: 'ignored' }).fields.end_month, null)
  assert.deepEqual(historyInput({ ...job, skills: [' Figma ', 'Figma'] }).fields.skills, ['Figma'])
  for (const start of ['2020-00', '2020-13', '2020-1', '2020-01-01', '1899-01', '2101-01']) assert.throws(() => historyInput({ ...job, start }))
  assert.throws(() => historyInput({ ...job, end: '2019-01' }))
  assert.throws(() => historyInput({ ...job, current: 'true' }))
  assert.throws(() => historyInput({ ...job, skills: Array(21).fill('Figma') }))
  assert.throws(() => historyInput({ ...job, skills: ['a'.repeat(101)] }))
  assert.throws(() => historyInput({ ...job, company: '' }))
})

test('public about reads preserve empty content, map dates, and distinguish setup from outages', async () => {
  function client(mode: 'empty' | 'content' | 'missing' | 'error') {
    return createClient<Database>('https://example.supabase.co', 'test-key', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: async input => {
        const url = new URL(String(input))
        if (mode === 'missing' || mode === 'error') return new Response(JSON.stringify({ code: mode === 'missing' ? 'PGRST205' : '42501', message: 'detail' }), { status: mode === 'missing' ? 404 : 403, headers: { 'Content-Type': 'application/json' } })
        const data = mode === 'empty' ? [] : url.pathname.endsWith('about_profile') ? [{ brief: 'Updated brief' }]
          : url.pathname.endsWith('about_skills') ? [{ name: 'Updated skill' }]
          : [{ id, title: 'Designer', company: 'Example', start_month: '2020-01-01', end_month: null, skills: ['Figma'], updated_at: version }]
        return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })
      } },
    })
  }
  assert.deepEqual(await fetchAboutContent(client('empty')), { brief: '', skills: [], history: [], unavailable: false })
  const updated = await fetchAboutContent(client('content'))
  assert.equal(updated.brief, 'Updated brief')
  assert.deepEqual(updated.skills, ['Updated skill'])
  assert.deepEqual(updated.history, [{ id, title: 'Designer', company: 'Example', start: '2020-01', end: null, current: true, skills: ['Figma'] }])
  assert.deepEqual(await fetchAboutContent(client('missing')), aboutSeedContent())
  assert.deepEqual(await fetchAboutContent(client('error')), { brief: '', skills: [], history: [], unavailable: true })
})

test('about migration preserves content and enforces public-read/admin-write PostgreSQL policies', async () => {
  const db = new PGlite()
  const admin = id
  const member = '40000000-0000-0000-0000-000000000002'
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz default now());
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
      grant execute on function auth.uid() to authenticated;
    `)
    for (const name of ['202611100001_dashboard_accounts.sql', '20261115003427_about_content_management.sql']) {
      await db.exec(await readFile(new URL('../supabase/migrations/' + name, import.meta.url), 'utf8'))
    }
    await db.query(`insert into auth.users(id,email,raw_user_meta_data) values ($1,'admin@example.com','{}'),($2,'member@example.com','{"role":"admin"}')`, [admin, member])
    await db.query("update public.user_roles set role='admin' where user_id=$1", [admin])
    await db.exec('set role anon')
    assert.equal((await db.query<{ brief: string }>('select brief from public.about_profile')).rows[0].brief, seedBrief)
    assert.equal((await db.query('select * from public.about_skills')).rows.length, seedSkills.length)
    assert.equal((await db.query('select * from public.about_work_history')).rows.length, seedHistory.length)
    await assert.rejects(db.query("update public.about_profile set brief='forged'"), /permission denied/)
    await assert.rejects(db.query("insert into public.about_skills(name) values ('forged')"), /permission denied/)
    await assert.rejects(db.query('delete from public.about_work_history'), /permission denied/)

    await db.exec(`reset role; set role authenticated; set request.jwt.claim.sub='${member}'`)
    assert.equal((await db.query('select * from public.about_work_history')).rows.length, seedHistory.length)
    assert.equal((await db.query("update public.about_profile set brief='forged' returning id")).rows.length, 0)
    assert.equal((await db.query("update public.about_skills set name='forged' returning id")).rows.length, 0)
    assert.equal((await db.query('delete from public.about_skills returning id')).rows.length, 0)
    assert.equal((await db.query('delete from public.about_work_history returning id')).rows.length, 0)
    await assert.rejects(db.query("insert into public.about_work_history(title,company,start_month) values ('forged','forged','2020-01-01')"), /row-level security/)
    await assert.rejects(db.query("insert into public.about_skills(name) values ('forged')"), /row-level security/)

    await db.exec(`set request.jwt.claim.sub='${admin}'`)
    const previous = (await db.query<{ version: string }>('select updated_at::text as version from public.about_profile')).rows[0].version
    assert.equal((await db.query("update public.about_profile set brief='New public brief' where updated_at=$1::timestamptz returning brief", [previous])).rows.length, 1)
    assert.equal((await db.query("update public.about_profile set brief='Stale' where updated_at=$1::timestamptz returning id", [previous])).rows.length, 0)
    await assert.rejects(db.query('delete from public.about_profile'), /permission denied/)
    await assert.rejects(db.query("insert into public.about_profile(brief) values ('duplicate')"), /permission denied/)
    await assert.rejects(db.query('update public.about_profile set updated_at=now()'), /permission denied/)
    await assert.rejects(db.query("update public.about_profile set brief=repeat('x',10001)"), /check constraint/)

    const skill = (await db.query<{ id: string; version: string }>("insert into public.about_skills(name,sort_order) values ('New skill',100) returning id,updated_at::text as version")).rows[0]
    await assert.rejects(db.query("insert into public.about_skills(name) values ('new SKILL')"), /unique constraint/)
    await assert.rejects(db.query("insert into public.about_skills(name,sort_order) values ('bad',-1)"), /check constraint/)
    await assert.rejects(db.query('update public.about_skills set updated_at=now() where id=$1', [skill.id]), /permission denied/)
    await db.query("update public.about_skills set name='Updated skill' where id=$1 and updated_at=$2::timestamptz", [skill.id, skill.version])
    assert.equal((await db.query('delete from public.about_skills where id=$1 and updated_at=$2::timestamptz returning id', [skill.id, skill.version])).rows.length, 0)

    const role = (await db.query<{ id: string; version: string }>("insert into public.about_work_history(title,company,start_month,end_month,skills) values ('New role','Example','2020-01-01',null,array['Figma']) returning id,updated_at::text as version")).rows[0]
    await db.query("update public.about_work_history set title='Updated role',end_month='2021-01-01' where id=$1 and updated_at=$2::timestamptz", [role.id, role.version])
    assert.equal((await db.query('delete from public.about_work_history where id=$1 and updated_at=$2::timestamptz returning id', [role.id, role.version])).rows.length, 0)
    for (const date of ['2020-01-02', '1899-01-01', '2101-01-01']) await assert.rejects(db.query('update public.about_work_history set start_month=$1 where id=$2', [date, role.id]), /check constraint/)
    await assert.rejects(db.query("update public.about_work_history set end_month='2019-01-01' where id=$1", [role.id]), /check constraint/)
    await assert.rejects(db.query("update public.about_work_history set skills=array[null]::text[] where id=$1", [role.id]), /check constraint/)
    await assert.rejects(db.query("update public.about_work_history set skills=array_fill('x'::text,array[21]) where id=$1", [role.id]), /check constraint/)
    await db.query('delete from public.about_work_history where id=$1', [role.id])
    await db.query('delete from public.about_skills where id=$1', [skill.id])
    await db.exec("set role anon")
    assert.equal((await db.query<{ brief: string }>('select brief from public.about_profile')).rows[0].brief, 'New public brief')
    assert.equal((await db.query("select * from public.about_skills where name='New skill'")).rows.length, 0)
  } finally { await db.close() }
})

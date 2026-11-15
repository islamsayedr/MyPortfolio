import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../src/auth/database'
import { LocalizationProvider } from '../src/localization'
import { ReviewCard } from '../src/reviews'
import { testimonialIdentity, testimonialInput, testimonialPage } from '../src/testimonials/validation'
import { fetchPublishedTestimonials, testimonialSeedPage } from '../src/testimonials/content'
import { seedTestimonials } from '../src/testimonials/seed'

const id = '60000000-0000-0000-0000-000000000001'
const version = '2026-11-15T00:00:00.123456+00:00'
const fields = { comment: ' Great work! ', reviewer_name: ' Example Name ', reviewer_title: ' Designer ', country: ' Egypt ', published: false, sort_order: 3 }

test('testimonial input only accepts content fields, bounded text, boolean publication and valid versions', () => {
  assert.deepEqual(testimonialInput({ ...fields, rating: 5, image_url: 'https://example.com/avatar.jpg', role: 'admin' }), {
    identity: null, fields: { comment: 'Great work!', reviewer_name: 'Example Name', reviewer_title: 'Designer', country: 'Egypt', published: false, sort_order: 3 },
  })
  assert.equal(testimonialInput({ ...fields, reviewer_title: undefined }).fields.reviewer_title, '')
  assert.deepEqual(testimonialInput({ ...fields, id, updated_at: version }).identity, { id, updated_at: version })
  for (const change of [{ comment: '' }, { comment: 'a'.repeat(5001) }, { reviewer_name: ' ' }, { reviewer_name: 'a'.repeat(121) }, { reviewer_title: 'a'.repeat(121) }, { country: '' }, { country: 'a'.repeat(101) }, { published: 'true' }, { sort_order: -1 }, { sort_order: 1.5 }, { sort_order: 100001 }, { id }]) {
    assert.throws(() => testimonialInput({ ...fields, ...change }))
  }
  assert.throws(() => testimonialIdentity({ id: 'bad', updated_at: version }))
  assert.throws(() => testimonialIdentity({ id, updated_at: 'bad' }))
  assert.deepEqual(testimonialPage({}), { page: 0 })
  for (const page of [-1, 0.5, 10001, '1']) assert.throws(() => testimonialPage({ page }))
})

test('public testimonial reads filter published rows, select no ratings/images, and never resurrect deleted content', async () => {
  let lastUrl: URL | undefined
  function client(mode: 'content' | 'empty' | 'missing' | 'error') {
    return createClient<Database>('https://example.supabase.co', 'test-key', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: async input => {
        lastUrl = new URL(String(input))
        assert.equal(lastUrl.searchParams.get('published'), 'eq.true')
        assert.equal(lastUrl.searchParams.get('order'), 'sort_order.asc,created_at.asc,id.asc')
        assert.equal(lastUrl.searchParams.get('select'), 'id,comment,reviewer_name,reviewer_title,country')
        if (mode === 'error' || mode === 'missing') return new Response(JSON.stringify({ code: mode === 'missing' ? 'PGRST205' : '42501', message: 'private error detail' }), { status: mode === 'missing' ? 404 : 403, headers: { 'Content-Type': 'application/json' } })
        const rows = mode === 'empty' ? [] : seedTestimonials
        return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json', 'Content-Range': rows.length ? '0-2/3' : '*/0' } })
      } },
    })
  }
  const featured = await fetchPublishedTestimonials(client('content'), 0, 3)
  assert.deepEqual(featured.testimonials, seedTestimonials)
  assert.equal(featured.total, 3)
  assert.equal(lastUrl?.searchParams.get('limit'), '3')
  assert.deepEqual(await fetchPublishedTestimonials(client('empty')), { testimonials: [], total: 0, page: 0, pageSize: 20, unavailable: false })
  assert.deepEqual(await fetchPublishedTestimonials(client('missing')), testimonialSeedPage())
  assert.deepEqual(await fetchPublishedTestimonials(client('error')), { testimonials: [], total: 0, page: 0, pageSize: 20, unavailable: true })
  await fetchPublishedTestimonials(client('empty'), 2)
  assert.equal(lastUrl?.searchParams.get('offset'), '40')
})

test('testimonial cards show comment, name, title and country without ratings or client images', () => {
  const html = renderToStaticMarkup(<LocalizationProvider state={{ locale: 'en-US', now: '2026-11-15T00:00:00Z' }}>
    <ReviewCard review={{ id, comment: '<script>unsafe()</script>', reviewer_name: 'Example Reviewer', reviewer_title: 'Product Designer', country: 'Egypt' }} />
  </LocalizationProvider>)
  for (const text of ['Example Reviewer', 'Product Designer', 'Egypt', '&lt;script&gt;unsafe()&lt;/script&gt;']) assert.ok(html.includes(text))
  assert.doesNotMatch(html, /<img|<script|★|Rated|rating|avatar/i)
})

test('testimonial migration seeds current comments and enforces public-published/admin-write access', async () => {
  const db = new PGlite()
  const admin = id
  const member = '60000000-0000-0000-0000-000000000002'
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz default now());
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
      grant execute on function auth.uid() to authenticated;
    `)
    for (const name of ['202611100001_dashboard_accounts.sql', '20261115013526_testimonials_management.sql']) await db.exec(await readFile(new URL('../supabase/migrations/' + name, import.meta.url), 'utf8'))
    await db.query(`insert into auth.users(id,email,raw_user_meta_data) values ($1,'admin@example.com','{}'),($2,'member@example.com','{"role":"admin"}')`, [admin, member])
    await db.query("update public.user_roles set role='admin' where user_id=$1", [admin])
    await db.exec('set role anon')
    assert.equal((await db.query('select * from public.testimonials')).rows.length, 3)
    await assert.rejects(db.query("insert into public.testimonials(comment,reviewer_name,country) values ('forged','forged','Egypt')"), /permission denied/)
    await assert.rejects(db.query("update public.testimonials set comment='forged'"), /permission denied/)
    await assert.rejects(db.query('delete from public.testimonials'), /permission denied/)

    await db.exec(`reset role; set role authenticated; set request.jwt.claim.sub='${admin}'`)
    const draft = (await db.query<{ id: string; version: string }>("insert into public.testimonials(comment,reviewer_name,reviewer_title,country) values ('Draft comment','Draft reviewer','Engineer','Egypt') returning id,updated_at::text as version")).rows[0]
    assert.equal((await db.query('select * from public.testimonials')).rows.length, 4)
    await assert.rejects(db.query('update public.testimonials set updated_at=now() where id=$1', [draft.id]), /permission denied/)
    await assert.rejects(db.query("update public.testimonials set comment='' where id=$1", [draft.id]), /check constraint/)
    await assert.rejects(db.query("update public.testimonials set country='' where id=$1", [draft.id]), /check constraint/)
    await assert.rejects(db.query('update public.testimonials set sort_order=-1 where id=$1', [draft.id]), /check constraint/)

    await db.exec(`set request.jwt.claim.sub='${member}'`)
    assert.equal((await db.query('select * from public.testimonials')).rows.length, 3, 'member metadata must not reveal drafts')
    assert.equal((await db.query('select * from public.testimonials where id=$1', [draft.id])).rows.length, 0)
    assert.equal((await db.query("update public.testimonials set comment='forged' returning id")).rows.length, 0)
    assert.equal((await db.query('delete from public.testimonials returning id')).rows.length, 0)
    await assert.rejects(db.query("insert into public.testimonials(comment,reviewer_name,country,published) values ('forged','forged','Egypt',true)"), /row-level security/)

    await db.exec(`set request.jwt.claim.sub='${admin}'`)
    assert.equal((await db.query('update public.testimonials set published=true where id=$1 and updated_at=$2::timestamptz returning id', [draft.id, draft.version])).rows.length, 1)
    assert.equal((await db.query('delete from public.testimonials where id=$1 and updated_at=$2::timestamptz returning id', [draft.id, draft.version])).rows.length, 0, 'stale deletes must fail')
    assert.equal((await db.query("update public.testimonials set comment='stale' where id=$1 and updated_at=$2::timestamptz returning id", [draft.id, draft.version])).rows.length, 0)
    await db.exec('reset role; set role anon')
    assert.equal((await db.query('select * from public.testimonials')).rows.length, 4)
    await db.exec(`reset role; set role authenticated; set request.jwt.claim.sub='${admin}'`)
    await db.query('delete from public.testimonials where id=$1', [draft.id])
    await db.exec('delete from public.testimonials; reset role; set role anon')
    assert.equal((await db.query('select * from public.testimonials')).rows.length, 0, 'removed testimonials must remain removed')
  } finally { await db.close() }
})

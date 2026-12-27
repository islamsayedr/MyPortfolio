import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { seedBrief, seedHistory, seedSkills } from '../src/about/seed'
import { seedTestimonials } from '../src/testimonials/seed'
import { seedLegacyIds, seedProjects } from '../src/work/seed'

// Execute the real D1 migrations (SQLite) in memory. This replaces the old
// Supabase/Postgres RLS suite: D1 has no row-level security, so authorization
// lives in the server functions and only schema constraints are tested here.
function openDatabase() {
  const db = new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys = ON')
  for (const name of ['0001_init.sql', '0002_seed.sql']) {
    db.exec(readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'))
  }
  return db
}

function count(db: DatabaseSync, sql: string) {
  return (db.prepare(sql).get() as { c: number }).c
}

// node:sqlite rows have a null prototype; spread into plain objects so
// deepEqual comparisons against literals work.
function rows<T>(db: DatabaseSync, sql: string): T[] {
  return (db.prepare(sql).all() as Record<string, unknown>[]).map(row => ({ ...row })) as T[]
}

const now = '2026-11-15T00:00:00.000Z'

test('D1 migrations seed the published portfolio content', () => {
  const db = openDatabase()
  try {
    assert.equal(count(db, 'select count(*) as c from work_projects'), 5)
    assert.equal(count(db, 'select count(*) as c from work_projects where published = 1'), 5)
    assert.equal(count(db, 'select count(*) as c from testimonials'), 3)
    assert.equal(count(db, 'select count(*) as c from testimonials where published = 1'), 3)
    assert.equal(count(db, 'select count(*) as c from about_skills'), 20)
    assert.equal(count(db, 'select count(*) as c from about_work_history'), 6)
    assert.equal(count(db, 'select count(*) as c from about_profile'), 1)
    assert.equal(count(db, 'select count(*) as c from subscribers'), 0)
    assert.equal(count(db, 'select count(*) as c from user'), 0)

    // Seeded rows carry the same content as the code seeds used as fallback.
    const work = rows<{ id: string; slug: string; title: string; image_url: string; image_alt: string; tags: string; created_at: string }>(
      db, 'select id, slug, title, image_url, image_alt, tags, created_at from work_projects order by sort_order')
    assert.deepEqual(work.map(({ created_at, tags, ...row }) => ({ ...row, tags: JSON.parse(tags) })),
      seedProjects.map(project => ({
        id: project.id,
        slug: Object.entries(seedLegacyIds).find(([, id]) => id === project.id)![0],
        title: project.title,
        image_url: project.image,
        image_alt: project.alt,
        tags: project.tags,
      })))
    for (const row of work) assert.match(row.created_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)

    assert.deepEqual(
      rows(db, 'select id, comment, reviewer_name, reviewer_title, country from testimonials order by sort_order'),
      seedTestimonials)
    assert.deepEqual(
      rows<{ name: string }>(db, 'select name from about_skills order by sort_order').map(row => row.name),
      seedSkills)
    assert.equal((db.prepare('select brief from about_profile where id = 1').get() as { brief: string }).brief, seedBrief)
    const history = rows<{ title: string; company: string; start_month: string; end_month: string | null; skills: string }>(
      db, 'select title, company, start_month, end_month, skills from about_work_history order by start_month desc')
    assert.deepEqual(history.map(row => ({
      title: row.title,
      company: row.company,
      start: row.start_month.slice(0, 7),
      end: row.end_month?.slice(0, 7) ?? null,
      skills: JSON.parse(row.skills),
    })), seedHistory.map(({ current, ...job }) => job))

    // The seed migration is idempotent: re-running it changes nothing.
    db.exec(readFileSync(new URL('../migrations/0002_seed.sql', import.meta.url), 'utf8'))
    assert.equal(count(db, 'select count(*) as c from work_projects'), 5)
    assert.equal(count(db, 'select count(*) as c from about_skills'), 20)
    assert.equal(count(db, 'select count(*) as c from about_profile'), 1)
  } finally { db.close() }
})

test('D1 schema enforces unique subscriber emails, skill names and work slugs', () => {
  const db = openDatabase()
  try {
    const insertSubscriber = db.prepare('insert into subscribers (email, created_at) values (?, ?)')
    const first = insertSubscriber.run('alice@example.com', now)
    assert.equal(typeof first.lastInsertRowid, 'number')
    assert.throws(() => insertSubscriber.run('alice@example.com', now), /UNIQUE constraint failed/)
    // Insert-or-ignore (the newsletter intake semantics) keeps one row.
    db.prepare('insert or ignore into subscribers (email, created_at) values (?, ?)').run('alice@example.com', now)
    assert.equal(count(db, "select count(*) as c from subscribers where email = 'alice@example.com'"), 1)

    // Skill names are unique case-insensitively ('Figma' is seeded).
    assert.throws(
      () => db.prepare('insert into about_skills (id, name, updated_at) values (?, ?, ?)').run('skill-x', 'figma', now),
      /UNIQUE constraint failed/)

    // Legacy work slugs are unique, but new projects may have no slug.
    const insertWork = db.prepare(`insert into work_projects
      (id, slug, title, image_url, image_alt, created_at, updated_at) values (?, ?, ?, '/imgs/a.jpg', 'Alt', ?, ?)`)
    assert.throws(() => insertWork.run('work-x', 'dal', 'Duplicate alias', now, now), /UNIQUE constraint failed/)
    insertWork.run('work-a', null, 'Same title', now, now)
    insertWork.run('work-b', null, 'Same title', now, now)
    assert.equal(count(db, 'select count(*) as c from work_projects where slug is null'), 2)
    // Drafts default to unpublished.
    assert.equal(count(db, "select count(*) as c from work_projects where id in ('work-a', 'work-b') and published = 0"), 2)
  } finally { db.close() }
})

test('D1 schema enforces check constraints on published flags, profile singleton and emails', () => {
  const db = openDatabase()
  try {
    assert.throws(() => db.prepare(`insert into work_projects
      (id, title, image_url, image_alt, published, created_at, updated_at)
      values ('work-x', 'Bad flag', '/imgs/a.jpg', 'Alt', 2, ?, ?)`).run(now, now), /CHECK constraint failed/)
    assert.throws(() => db.prepare(`insert into testimonials
      (id, comment, reviewer_name, country, published, created_at, updated_at)
      values ('testimonial-x', 'Hi', 'Name', 'Egypt', -1, ?, ?)`).run(now, now), /CHECK constraint failed/)
    assert.throws(() => db.prepare(`insert into work_projects
      (id, title, image_url, image_alt, created_at, updated_at)
      values ('work-y', '   ', '/imgs/a.jpg', 'Alt', ?, ?)`).run(now, now), /CHECK constraint failed/)

    // about_profile is a singleton pinned to id = 1.
    assert.throws(() => db.prepare('insert into about_profile (id, brief, updated_at) values (2, ?, ?)').run('second', now),
      /CHECK constraint failed/)
    assert.throws(() => db.prepare('insert into about_profile (id, brief, updated_at) values (1, ?, ?)').run('duplicate', now),
      /UNIQUE constraint failed/)

    // Subscriber emails must already be normalized lowercase.
    const insertSubscriber = db.prepare('insert into subscribers (email, created_at) values (?, ?)')
    for (const email of ['UPPER@example.com', ' padded@example.com ', 'no-at-sign', 'a@b', 'x'.repeat(250) + '@a.co']) {
      assert.throws(() => insertSubscriber.run(email, now), /CHECK constraint failed/, email)
    }

    // Work history cannot end before it starts.
    assert.throws(() => db.prepare(`insert into about_work_history
      (id, title, company, start_month, end_month, updated_at)
      values ('history-x', 'Role', 'Example', '2021-01-01', '2020-01-01', ?)`).run(now), /CHECK constraint failed/)
  } finally { db.close() }
})

test('Better Auth tables cascade session/account deletion with the user', () => {
  const db = openDatabase()
  try {
    db.prepare('insert into user (id, name, email, created_at, updated_at) values (?, ?, ?, ?, ?)')
      .run('user-1', 'Admin', 'admin@example.com', 1, 1)
    assert.throws(() => db.prepare('insert into user (id, name, email, created_at, updated_at) values (?, ?, ?, ?, ?)')
      .run('user-2', 'Copy', 'admin@example.com', 1, 1), /UNIQUE constraint failed/)
    db.prepare('insert into session (id, expires_at, token, created_at, updated_at, user_id) values (?, ?, ?, ?, ?, ?)')
      .run('session-1', 2, 'token-1', 1, 1, 'user-1')
    db.prepare(`insert into account (id, account_id, provider_id, user_id, password, created_at, updated_at)
      values (?, ?, 'credential', ?, 'hashed', ?, ?)`).run('account-1', 'user-1', 'user-1', 1, 1)
    db.prepare('insert into verification (id, identifier, value, expires_at) values (?, ?, ?, ?)')
      .run('verification-1', 'admin@example.com', 'code', 2)

    // Foreign keys are enforced while PRAGMA foreign_keys is on.
    assert.throws(() => db.prepare('insert into session (id, expires_at, token, created_at, updated_at, user_id) values (?, ?, ?, ?, ?, ?)')
      .run('session-2', 2, 'token-2', 1, 1, 'missing-user'), /FOREIGN KEY constraint failed/)
    assert.throws(() => db.prepare('insert into session (id, expires_at, token, created_at, updated_at, user_id) values (?, ?, ?, ?, ?, ?)')
      .run('session-3', 2, 'token-1', 1, 1, 'user-1'), /UNIQUE constraint failed/)

    db.prepare('delete from user where id = ?').run('user-1')
    assert.equal(count(db, 'select count(*) as c from session'), 0)
    assert.equal(count(db, 'select count(*) as c from account'), 0)
    assert.equal(count(db, 'select count(*) as c from verification'), 1, 'verification rows are not user-owned')
  } finally { db.close() }
})

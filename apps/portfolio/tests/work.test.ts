import assert from 'node:assert/strict'
import test from 'node:test'
import { reorderWorkInput, workId, workIdentity, workInput, workPage, legacyProjectKey } from '../src/work/validation'
import { seedLegacyIds, seedProjects } from '../src/work/seed'
import { projectFromRow, workRowFromRecord, type WorkRecord, type WorkRow } from '../src/work/types'

const input = { title: 'New project', description: '', presentation: '', image_url: '/imgs/sc.jpg', image_alt: 'App preview', tags: ['UI Design'], published: false, sort_order: 5 }

test('work input whitelists fields, preserves drafts and normalizes categories', () => {
  const data = workInput({ ...input, title: ' Project ', tags: [' UI Design ', 'UI Design'], role: 'admin', created_at: 'forged', slug: 'ignored-alias' })
  assert.equal(data.identity, null)
  assert.equal(data.fields.title, 'Project')
  assert.equal(data.fields.published, false)
  const markdown = '    Indented code\n\nA line with a hard break  \nNext line\n'
  assert.equal(workInput({ ...input, presentation: markdown }).fields.presentation, markdown, 'Markdown whitespace must be preserved')
  assert.deepEqual(data.fields.tags, ['UI Design'])
  assert.equal('slug' in data.fields, false)
  assert.equal('role' in data.fields, false)
  assert.equal('created_at' in data.fields, false)
  assert.equal(workInput({ ...input, image_url: 'https://example.com/image.png' }).fields.image_url, 'https://example.com/image.png')
})

test('work validation rejects unsafe images, legacy keys, unbounded data and invalid versions', () => {
  for (const image_url of ['javascript:alert(1)', 'data:image/svg+xml,hi', '//evil.test/image', '/\\evil.test/x', 'http://example.com/image.png', 'https://u:p@example.com/a', '/imgs/a\n.jpg']) assert.throws(() => workInput({ ...input, image_url }))
  for (const slug of ['../admin', '/work/test', 'A B', 'has/slash', 'a'.repeat(101)]) assert.throws(() => legacyProjectKey(slug))
  for (const data of [{ title: '' }, { description: 'a'.repeat(10001) }, { presentation: 'a'.repeat(100001) }, { presentation: null }, { presentation: 42 }, { presentation: '\0' }, { tags: Array(21).fill('UI') }, { tags: [null] }, { tags: ['a'.repeat(61)] }, { published: 'true' }, { sort_order: -1 }, { sort_order: 1.5 }, { sort_order: 100001 }]) assert.throws(() => workInput({ ...input, ...data }))
  assert.equal(workId('10000000-0000-0000-0000-000000000001'), '10000000-0000-0000-0000-000000000001')
  for (const id of ['draft-slug', '../admin', '', null]) assert.throws(() => workId(id))
  assert.throws(() => workIdentity({ id: 'forged', updated_at: new Date().toISOString() }))
  assert.throws(() => workIdentity({ id: '10000000-0000-0000-0000-000000000001', updated_at: 'yesterday' }))
  assert.throws(() => workPage({ page: -1 }))
})

test('public project identities use the database UUID, never a legacy alias or title', () => {
  const row: WorkRow = { ...input, id: '30000000-0000-0000-0000-000000000001', slug: 'old-alias', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  assert.equal(projectFromRow(row).id, row.id)
  assert.equal(projectFromRow({ ...row, title: 'Changed title' }).id, row.id)
  for (const project of seedProjects) assert.equal(workId(project.id), project.id)
  assert.equal(new Set(seedProjects.map(project => project.id)).size, seedProjects.length)
})

test('reorder input requires a bounded page, unique IDs and valid versions', () => {
  const identity = { id: '10000000-0000-0000-0000-000000000001', updated_at: new Date().toISOString() }
  assert.deepEqual(reorderWorkInput({ page: 0, projects: [identity] }), { page: 0, projects: [identity] })
  for (const value of [{ page: -1, projects: [identity] }, { page: 0, projects: [] }, { page: 0, projects: [identity, identity] }, { page: 0, projects: Array(21).fill(identity) }, { page: 0, projects: [{ ...identity, updated_at: 'forged' }] }]) assert.throws(() => reorderWorkInput(value))
})

test('workRowFromRecord maps D1 records and parses JSON tags defensively', () => {
  const record: WorkRecord = {
    id: '30000000-0000-0000-0000-000000000001', slug: 'old-alias', title: 'Project', description: 'Desc',
    presentation: '# Case study', imageUrl: '/imgs/sc.jpg', imageAlt: 'App preview',
    tags: '["UI Design","Mobile App"]', published: true, sortOrder: 2,
    createdAt: '2026-11-11T12:32:40.000Z', updatedAt: '2026-11-12T12:32:40.000Z',
  }
  const row = workRowFromRecord(record)
  assert.deepEqual(row, {
    id: record.id, slug: 'old-alias', title: 'Project', description: 'Desc', presentation: '# Case study',
    image_url: '/imgs/sc.jpg', image_alt: 'App preview', tags: ['UI Design', 'Mobile App'], published: true,
    sort_order: 2, created_at: record.createdAt, updated_at: record.updatedAt,
  })
  assert.deepEqual(projectFromRow(row), {
    id: record.id, title: 'Project', description: 'Desc', presentation: '# Case study',
    image: '/imgs/sc.jpg', alt: 'App preview', tags: ['UI Design', 'Mobile App'],
  })
  // Malformed or non-array JSON tags degrade to an empty list, never a crash.
  for (const tags of ['not json', '{"tag":"UI"}', '"UI Design"', '42', '']) {
    assert.deepEqual(workRowFromRecord({ ...record, tags }).tags, [], tags)
  }
  assert.deepEqual(workRowFromRecord({ ...record, tags: '["UI",42,null,"UX"]' }).tags, ['UI', 'UX'])
  assert.equal(workRowFromRecord({ ...record, slug: null, published: false }).slug, null)
  assert.equal(workRowFromRecord({ ...record, slug: null, published: false }).published, false)
})

test('seed legacy aliases point at the seed project IDs', () => {
  assert.deepEqual(Object.keys(seedLegacyIds).sort(), ['couponz-souq', 'dal', 'shipin', 'tia-jewelry', 'tracker-3arbya'])
  for (const id of Object.values(seedLegacyIds)) assert.ok(seedProjects.some(project => project.id === id))
})

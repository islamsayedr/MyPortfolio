import assert from 'node:assert/strict'
import test from 'node:test'
import { aboutIdentity, briefInput, historyInput, skillInput } from '../src/about/validation'
import { aboutContentFromRows, aboutSeedContent } from '../src/about/content'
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

test('about content from D1 rows preserves empty content and maps history dates', () => {
  assert.deepEqual(aboutContentFromRows('', [], []), { brief: '', skills: [], history: [], unavailable: false })
  const updated = aboutContentFromRows('Updated brief', ['Updated skill'], [
    { id, title: 'Designer', company: 'Example', start_month: '2020-01-01', end_month: null, skills: ['Figma'], updated_at: version },
    { id: '40000000-0000-0000-0000-000000000002', title: 'Intern', company: 'Studio', start_month: '2019-06-01', end_month: '2019-12-01', skills: [], updated_at: version },
  ])
  assert.equal(updated.brief, 'Updated brief')
  assert.deepEqual(updated.skills, ['Updated skill'])
  assert.deepEqual(updated.history, [
    { id, title: 'Designer', company: 'Example', start: '2020-01', end: null, current: true, skills: ['Figma'] },
    { id: '40000000-0000-0000-0000-000000000002', title: 'Intern', company: 'Studio', start: '2019-06', end: '2019-12', current: false, skills: [] },
  ])
  assert.equal(updated.unavailable, false)
})

test('about seed content is the fallback brief, skills and history', () => {
  assert.deepEqual(aboutSeedContent(), { brief: seedBrief, skills: seedSkills, history: seedHistory, unavailable: false })
})

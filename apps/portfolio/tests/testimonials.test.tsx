import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import test from 'node:test'
import { LocalizationProvider } from '../src/localization'
import { ReviewCard } from '../src/reviews'
import { testimonialIdentity, testimonialInput, testimonialPage } from '../src/testimonials/validation'
import { testimonialSeedPage } from '../src/testimonials/content'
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

test('testimonial seed page pages the fallback comments without ratings or images', () => {
  assert.deepEqual(testimonialSeedPage(), { testimonials: seedTestimonials, total: 3, page: 0, pageSize: 20, unavailable: false })
  assert.deepEqual(testimonialSeedPage(0, 2), { testimonials: seedTestimonials.slice(0, 2), total: 3, page: 0, pageSize: 2, unavailable: false })
  assert.deepEqual(testimonialSeedPage(1, 2), { testimonials: seedTestimonials.slice(2), total: 3, page: 1, pageSize: 2, unavailable: false })
  assert.deepEqual(testimonialSeedPage(2, 2).testimonials, [])
  for (const testimonial of testimonialSeedPage().testimonials) {
    assert.deepEqual(Object.keys(testimonial).sort(), ['comment', 'country', 'id', 'reviewer_name', 'reviewer_title'])
  }
})

test('testimonial cards show comment, name, title and country without ratings or client images', () => {
  const html = renderToStaticMarkup(<LocalizationProvider state={{ locale: 'en-US', now: '2026-11-15T00:00:00Z' }}>
    <ReviewCard review={{ id, comment: '<script>unsafe()</script>', reviewer_name: 'Example Reviewer', reviewer_title: 'Product Designer', country: 'Egypt' }} />
  </LocalizationProvider>)
  for (const text of ['Example Reviewer', 'Product Designer', 'Egypt', '&lt;script&gt;unsafe()&lt;/script&gt;']) assert.ok(html.includes(text))
  assert.doesNotMatch(html, /<img|<script|★|Rated|rating|avatar/i)
})

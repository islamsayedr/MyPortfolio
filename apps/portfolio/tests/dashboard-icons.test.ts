import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import test from 'node:test'
import { DashboardIcon, type DashboardIconName } from '../src/dashboard/icons'

const names: DashboardIconName[] = ['overview', 'work', 'about', 'users', 'subscribers', 'testimonials', 'account', 'logout', 'arrow']

test('dashboard glyphs use square dimensions and sharp contours without corner decorations', () => {
  const distinct = new Set<string>()
  for (const name of names) {
    const outline = renderToStaticMarkup(createElement(DashboardIcon, { name }))
    const solid = renderToStaticMarkup(createElement(DashboardIcon, { name, active: true }))
    assert.match(outline, /width="24" height="24" viewBox="0 0 24 24"/)
    assert.match(outline, /aria-hidden="true" focusable="false"/)
    assert.match(outline, /data-icon-variant="outline"/)
    assert.match(solid, /data-icon-variant="solid"/)
    assert.equal((outline.match(/<path /g) ?? []).length, 1)
    assert.equal((solid.match(/<path /g) ?? []).length, 1)
    assert.match(outline, /stroke-linecap="square" stroke-linejoin="miter"/)
    assert.match(solid, /fill="currentColor"/)
    assert.notEqual(outline, solid)
    for (const path of [...outline.matchAll(/ d="([^"]+)"/g), ...solid.matchAll(/ d="([^"]+)"/g)]) {
      assert.doesNotMatch(path[1], /[aAcCqQsStT]/, 'glyphs must have no curves or arcs')
    }
    distinct.add(outline)
  }
  assert.equal(distinct.size, names.length)
})

test('dashboard icons allow square sizing and RTL rotation classes without taking focus', () => {
  const markup = renderToStaticMarkup(createElement(DashboardIcon, { name: 'arrow', size: 18, className: 'rtl:rotate-180' }))
  assert.match(markup, /width="18" height="18"/)
  assert.match(markup, /rtl:rotate-180/)
  assert.doesNotMatch(markup, /tabindex|<title/)
})

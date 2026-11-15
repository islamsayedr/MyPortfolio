import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterContextProvider } from '@tanstack/react-router'
import test from 'node:test'
import { Tabs, TabList, TabPanel, TabNav, TabLink, nextTabValue, tabClassName } from '../src/ui/tabs'

const items = [{ value: 'info', label: 'Information' }, { value: 'disabled', label: 'Disabled', disabled: true }, { value: 'presentation', label: 'Presentation' }] as const

test('tab keyboard navigation wraps, skips disabled items and respects RTL/orientation', () => {
  assert.equal(nextTabValue(items, 'info', 'ArrowRight'), 'presentation')
  assert.equal(nextTabValue(items, 'info', 'ArrowLeft'), 'presentation')
  const three = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }, { value: 'c', label: 'C' }]
  assert.equal(nextTabValue(three, 'a', 'ArrowLeft'), 'c')
  assert.equal(nextTabValue(three, 'a', 'ArrowRight', 'rtl'), 'c')
  assert.equal(nextTabValue(three, 'a', 'ArrowLeft', 'rtl'), 'b')
  assert.equal(nextTabValue(items, 'presentation', 'Home'), 'info')
  assert.equal(nextTabValue(items, 'info', 'End'), 'presentation')
  assert.equal(nextTabValue(items, 'info', 'ArrowDown', 'ltr', 'vertical'), 'presentation')
  assert.equal(nextTabValue(items, 'presentation', 'ArrowUp', 'rtl', 'vertical'), 'info')
  assert.equal(nextTabValue(items, 'info', 'ArrowDown'), null)
  assert.equal(nextTabValue(items, 'info', 'ArrowRight', 'ltr', 'vertical'), null)
  assert.equal(nextTabValue(items, 'info', 'Tab'), null)
  assert.equal(nextTabValue(items, 'info', 'Enter'), null)
  assert.equal(nextTabValue([], 'info', 'Home'), null)
  assert.equal(nextTabValue([{ value: 'x', label: 'X', disabled: true }], 'x', 'End'), null)
})

function localTabs(enabled = true) {
  return <Tabs items={items} value="info" onValueChange={() => {}} enabled={enabled}>
    <TabList aria-label="Editor tabs" />
    <TabPanel value="info"><input defaultValue="Unsaved title" /></TabPanel>
    <TabPanel value="disabled">Unavailable</TabPanel>
    <TabPanel value="presentation"><textarea defaultValue="Unsaved presentation" /></TabPanel>
  </Tabs>
}

test('local tabs keep panels mounted with linked IDs, roving focus and brand active styling', () => {
  const html = renderToStaticMarkup(localTabs())
  assert.match(html, /role="tablist" aria-label="Editor tabs" aria-orientation="horizontal"/)
  assert.equal((html.match(/role="tab"/g) ?? []).length, 3)
  assert.equal((html.match(/role="tabpanel"/g) ?? []).length, 3)
  assert.equal((html.match(/tabindex="0"/g) ?? []).length, 1)
  assert.equal((html.match(/hidden=""/g) ?? []).length, 2)
  assert.match(html, /disabled=""/)
  assert.match(html, /Unsaved title/)
  assert.match(html, /Unsaved presentation/)
  const controls = [...html.matchAll(/aria-controls="([^"]+)"/g)].map(match => match[1])
  for (const target of controls) assert.ok(html.includes(`id="${target}"`))
  const labels = [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map(match => match[1])
  for (const label of labels) assert.ok(html.includes(`id="${label}"`))
  assert.match(tabClassName(true), /bg-accent\/10/)
  assert.doesNotMatch(tabClassName(false), /bg-accent\/10/)
  const twoSets = renderToStaticMarkup(<>{localTabs()}{localTabs()}</>)
  const ids = [...twoSets.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, ids.length, 'multiple tab sets must not share DOM IDs')
})

test('disabled tab mode shows the combined create form without tab roles or hidden fields', () => {
  const html = renderToStaticMarkup(localTabs(false))
  assert.doesNotMatch(html, /role="tab|aria-labelledby|hidden=""/)
  assert.match(html, /Unsaved title/)
  assert.match(html, /Unsaved presentation/)
})

test('route tabs retain actual navigation links and the same active styles', async () => {
  const root = createRootRoute()
  const skillRoute = createRoute({ getParentRoute: () => root, path: '/dashboard/about/skills/new' })
  const briefRoute = createRoute({ getParentRoute: () => root, path: '/dashboard/about/brief' })
  const router = createRouter({ routeTree: root.addChildren([skillRoute, briefRoute]), history: createMemoryHistory({ initialEntries: ['/dashboard/about/skills/new'] }) })
  await router.load()
  const html = renderToStaticMarkup(<RouterContextProvider router={router}>
    <TabNav aria-label="About management">
      <TabLink to="/dashboard/about/skills">Skills</TabLink>
      <TabLink to="/dashboard/about/brief">Brief</TabLink>
    </TabNav>
  </RouterContextProvider>)
  assert.match(html, /<nav aria-label="About management"/)
  assert.match(html, /href="\/dashboard\/about\/skills"/)
  assert.match(html, /aria-current="page"/)
  assert.match(html, /data-status="active"/)
  assert.match(html, /bg-accent\/10/)
  assert.doesNotMatch(html, /role="tab"|role="tablist"/)
})

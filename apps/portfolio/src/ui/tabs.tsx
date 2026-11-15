import { createContext, forwardRef, useContext, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { createLink } from '@tanstack/react-router'
import { focusClass } from '../ui'

export type TabItem<T extends string = string> = { value: T; label: ReactNode; disabled?: boolean }
type Direction = 'ltr' | 'rtl'
type Orientation = 'horizontal' | 'vertical'

const listClass = 'flex min-w-0 border-b border-ink/10'
export function tabClassName(active: boolean) {
  return `inline-flex min-h-10 min-w-0 flex-1 items-center justify-center border-b-2 px-3 py-2 text-center text-sm disabled:cursor-not-allowed disabled:opacity-50 ${active ? 'border-accent bg-accent/10 font-medium text-accent' : 'border-transparent text-muted hover:bg-paper hover:text-ink'} ${focusClass}`
}

export function nextTabValue(items: readonly TabItem[], current: string, key: string, direction: Direction = 'ltr', orientation: Orientation = 'horizontal') {
  const enabled = items.filter(item => !item.disabled)
  if (!enabled.length) return null
  if (key === 'Home') return enabled[0].value
  if (key === 'End') return enabled[enabled.length - 1].value
  let step: number
  if (orientation === 'vertical' && (key === 'ArrowUp' || key === 'ArrowDown')) step = key === 'ArrowDown' ? 1 : -1
  else if (orientation === 'horizontal' && (key === 'ArrowLeft' || key === 'ArrowRight')) step = (key === 'ArrowRight') === (direction === 'ltr') ? 1 : -1
  else return null
  const index = enabled.findIndex(item => item.value === current)
  return enabled[(Math.max(index, 0) + step + enabled.length) % enabled.length].value
}

type TabsContextValue = {
  id: string
  items: readonly TabItem[]
  value: string
  onValueChange: (value: string) => void
  direction: Direction
  orientation: Orientation
  enabled: boolean
}
const TabsContext = createContext<TabsContextValue | null>(null)
function useTabs() {
  const context = useContext(TabsContext)
  if (!context) throw new Error('TabList and TabPanel must be rendered inside Tabs.')
  return context
}
function tabId(id: string, value: string) { return `${id}-${encodeURIComponent(value)}-tab` }
function panelId(id: string, value: string) { return `${id}-${encodeURIComponent(value)}-panel` }

/** Controlled local tabs. Panels stay mounted so drafts and field state survive.
 * Set enabled=false to show all panels without tab semantics (e.g. a create form).
 * Labels are React nodes; translate them at the call site.
 */
export function Tabs<T extends string>({ items, value, onValueChange, direction = 'ltr', orientation = 'horizontal', enabled = true, children }: {
  items: readonly TabItem<T>[]
  value: T
  onValueChange: (value: T) => void
  direction?: Direction
  orientation?: Orientation
  enabled?: boolean
  children: ReactNode
}) {
  const id = useId()
  return <TabsContext.Provider value={{ id, items, value, onValueChange: next => onValueChange(next as T), direction, orientation, enabled }}>{children}</TabsContext.Provider>
}

export function TabList({ 'aria-label': label, className = '' }: { 'aria-label': string; className?: string }) {
  const context = useTabs()
  const refs = useRef(new Map<string, HTMLButtonElement>())
  if (!context.enabled) return null
  return <div role="tablist" aria-label={label} aria-orientation={context.orientation} dir={context.direction} className={`${listClass} ${context.orientation === 'vertical' ? 'flex-col' : ''} ${className}`}>
    {context.items.map(item => <button key={item.value} ref={element => { if (element) refs.current.set(item.value, element); else refs.current.delete(item.value) }} type="button" role="tab" id={tabId(context.id, item.value)} aria-controls={panelId(context.id, item.value)} aria-selected={context.value === item.value} tabIndex={!item.disabled && context.value === item.value ? 0 : -1} disabled={item.disabled} className={tabClassName(context.value === item.value)} onClick={() => context.onValueChange(item.value)} onKeyDown={event => {
      const next = nextTabValue(context.items, item.value, event.key, context.direction, context.orientation)
      if (next === null) return
      event.preventDefault()
      context.onValueChange(next)
      refs.current.get(next)?.focus()
    }}>{item.label}</button>)}
  </div>
}

export function TabPanel({ value, children, ...props }: Omit<ComponentPropsWithoutRef<'div'>, 'id' | 'role' | 'hidden' | 'aria-labelledby'> & { value: string }) {
  const context = useTabs()
  return <div {...props} role={context.enabled ? 'tabpanel' : undefined} id={panelId(context.id, value)} aria-labelledby={context.enabled ? tabId(context.id, value) : undefined} hidden={context.enabled && context.value !== value}>{children}</div>
}

/** Route-backed tabs are real navigation links, not ARIA tabs controlling panels. */
export function TabNav({ 'aria-label': label, className = '', children }: { 'aria-label': string; className?: string; children: ReactNode }) {
  return <nav aria-label={label} className={`${listClass} ${className}`}>{children}</nav>
}
const TabAnchor = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<'a'> & { 'data-status'?: string }>(function TabAnchor({ className = '', ...props }, ref) {
  return <a {...props} ref={ref} className={`${tabClassName(props['data-status'] === 'active')} ${className}`} />
})
// Preserve typed to/params/search and native link behaviors (including new tabs).
export const TabLink = createLink(TabAnchor)

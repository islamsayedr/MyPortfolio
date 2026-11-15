# Shared tabs

Import from `./tabs` (or `../ui/tabs` from feature modules).

## Local content tabs

`Tabs` is controlled and renders no wrapper element. `TabList` renders equal-width tab buttons; `TabPanel` keeps inactive panels mounted but hidden, preserving form drafts.

```tsx
const [value, setValue] = useState<'details' | 'preview'>('details')

<Tabs
  items={[
    { value: 'details', label: t('Details') },
    { value: 'preview', label: t('Preview') },
  ]}
  value={value}
  onValueChange={setValue}
  direction={direction}
>
  <TabList aria-label={t('Editor')} />
  <TabPanel value="details">{/* Fields */}</TabPanel>
  <TabPanel value="preview">{/* Preview */}</TabPanel>
</Tabs>
```

- Labels are React nodes; localization stays at the call site.
- IDs and ARIA relationships are generated per tab set.
- Arrow keys activate/focus tabs, wrap, and skip disabled items. Home/End jump to the first/last available tab; horizontal arrows respect RTL.
- Use `orientation="vertical"` for Up/Down navigation.
- An item can specify `disabled: true`. The controlled value should identify an enabled item.
- Use `enabled={false}` to hide the list and render all panels without tab semantics, as in the work create form.
- Put the components inside a disabled fieldset to disable an entire form.
- `className` on the list/panels supports feature-specific layout.

## Route-backed navigation

Use real links rather than ARIA tabs for pages with separate URLs:

```tsx
<TabNav aria-label={t('About management')}>
  <TabLink to="/dashboard/about/brief">{t('Brief summary')}</TabLink>
  <TabLink to="/dashboard/about/skills">{t('Skills & tools')}</TabLink>
</TabNav>
```

`TabLink` retains TanStack Router's typed destinations, params/search, preloading, active descendant matching, and native link behaviors. Both variants share `tabClassName`, including the 10%-opacity brand background on the active item.

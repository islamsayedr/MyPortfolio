import { Link, useRouter } from '@tanstack/react-router'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { fieldClass } from '../dashboard/components'
import { useLocale } from '../localization'
import { focusClass, primaryButtonClass } from '../ui'
import { saveAboutBrief, saveAboutExperience, saveAboutSkill } from './admin.functions'
import type { BriefRow, HistoryRow, SkillRow } from './types'
import { briefInput, historyInput, skillInput } from './validation'

// All editors share a synchronous submission lock, translated errors, and
// server-side version checks. No privileged credentials are used in the browser.
function EditorForm({ title, children, onSave, cancelTo }: { title: string; children: ReactNode; onSave: () => Promise<void>; cancelTo?: '/dashboard/about/skills' | '/dashboard/about/history' }) {
  const { t } = useLocale()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const submitting = useRef(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    submitting.current = true
    setPending(true); setError(''); setStatus('')
    try { await onSave(); setStatus('About content saved.') }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save about content.') }
    finally { submitting.current = false; setPending(false) }
  }
  return <section className="max-w-2xl">
    <h1 className="sr-only">{t(title)}</h1>
    <p className="mb-6 text-sm text-muted">{t('Changes are published immediately on the about page.')}</p>
    {error && <p className="mb-4 text-sm text-accent" role="alert">{t(error)}</p>}
    {status && <p className="mb-4 text-sm text-muted" role="status">{t(status)}</p>}
    <form onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-6">
        {children}
        <div className="flex items-center gap-4">
          <button type="submit" className={`${primaryButtonClass} disabled:cursor-wait disabled:opacity-50`}>{t(pending ? 'Saving…' : 'Save changes')}</button>
          {cancelTo && <Link className={`text-sm text-muted ${focusClass}`} to={cancelTo} search={{ page: 0 }} disabled={pending}>{t('Cancel')}</Link>}
        </div>
      </fieldset>
    </form>
  </section>
}

export function BriefEditor({ initial }: { initial: BriefRow }) {
  const { t } = useLocale()
  const router = useRouter()
  const [brief, setBrief] = useState(initial.brief)
  const [version, setVersion] = useState(initial.updated_at)
  return <EditorForm title="Brief summary" onSave={async () => {
    const input = { brief, updated_at: version }
    briefInput(input)
    const saved = await saveAboutBrief({ data: input })
    setVersion(saved.updated_at)
    await router.invalidate()
  }}>
    <div><label htmlFor="about-brief" className="mb-2 block text-sm font-medium">{t('Brief summary')}</label>
      <textarea id="about-brief" className={fieldClass} rows={10} maxLength={10000} value={brief} onChange={event => setBrief(event.target.value)} dir="auto" />
      <p className="mt-2 text-xs text-muted">{t('Plain text. Up to 10000 characters.')}</p>
    </div>
  </EditorForm>
}

export function SkillEditor({ initial }: { initial: SkillRow | null }) {
  const { t } = useLocale()
  const router = useRouter()
  const [name, setName] = useState(initial?.name ?? '')
  const [order, setOrder] = useState(initial?.sort_order ?? 0)
  return <EditorForm title={initial ? 'Edit skill' : 'New skill'} cancelTo="/dashboard/about/skills" onSave={async () => {
    const input = { name, sort_order: order, ...(initial ? { id: initial.id, updated_at: initial.updated_at } : {}) }
    skillInput(input)
    await saveAboutSkill({ data: input })
    await router.invalidate()
    await router.navigate({ to: '/dashboard/about/skills', search: { page: 0 } })
  }}>
    <div><label htmlFor="skill-name" className="mb-2 block text-sm font-medium">{t('Skill name')}</label><input id="skill-name" className={fieldClass} required maxLength={100} value={name} onChange={event => setName(event.target.value)} dir="auto" /></div>
    <div><label htmlFor="skill-order" className="mb-2 block text-sm font-medium">{t('Display order')}</label><input id="skill-order" type="number" min={0} max={100000} step={1} required className={fieldClass} value={Number.isNaN(order) ? '' : order} onChange={event => setOrder(event.target.valueAsNumber)} /><p className="mt-2 text-xs text-muted">{t('Lower numbers appear first.')}</p></div>
  </EditorForm>
}

export function HistoryEditor({ initial }: { initial: HistoryRow | null }) {
  const { t } = useLocale()
  const router = useRouter()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [company, setCompany] = useState(initial?.company ?? '')
  const [start, setStart] = useState(initial?.start_month.slice(0, 7) ?? '')
  const [end, setEnd] = useState(initial?.end_month?.slice(0, 7) ?? '')
  const [current, setCurrent] = useState(initial ? initial.end_month === null : false)
  const [skills, setSkills] = useState(initial?.skills.join('\n') ?? '')
  return <EditorForm title={initial ? 'Edit work history entry' : 'New work history entry'} cancelTo="/dashboard/about/history" onSave={async () => {
    const input = { title, company, start, end, current, skills: skills.split('\n').map(value => value.trim()).filter(Boolean), ...(initial ? { id: initial.id, updated_at: initial.updated_at } : {}) }
    historyInput(input)
    await saveAboutExperience({ data: input })
    await router.invalidate()
    await router.navigate({ to: '/dashboard/about/history', search: { page: 0 } })
  }}>
    <div><label htmlFor="role-title" className="mb-2 block text-sm font-medium">{t('Role title')}</label><input id="role-title" className={fieldClass} required maxLength={120} value={title} onChange={event => setTitle(event.target.value)} dir="auto" /></div>
    <div><label htmlFor="role-company" className="mb-2 block text-sm font-medium">{t('Company')}</label><input id="role-company" className={fieldClass} required maxLength={120} value={company} onChange={event => setCompany(event.target.value)} dir="auto" /></div>
    <div><label htmlFor="role-start" className="mb-2 block text-sm font-medium">{t('Start month')}</label><input id="role-start" type="month" min="1900-01" max="2100-12" className={fieldClass} required value={start} onChange={event => setStart(event.target.value)} /></div>
    <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={current} onChange={event => setCurrent(event.target.checked)} className={focusClass} />{t('I currently work here')}</label>
    {!current && <div><label htmlFor="role-end" className="mb-2 block text-sm font-medium">{t('End month')}</label><input id="role-end" type="month" min={start || '1900-01'} max="2100-12" className={fieldClass} required value={end} onChange={event => setEnd(event.target.value)} /></div>}
    <div><label htmlFor="role-skills" className="mb-2 block text-sm font-medium">{t('Skills used (one per line)')}</label><textarea id="role-skills" className={fieldClass} rows={5} maxLength={2019} value={skills} onChange={event => setSkills(event.target.value)} dir="auto" /><p className="mt-2 text-xs text-muted">{t('Up to 20 skills, 100 characters each. Work history is ordered by start month.')}</p></div>
  </EditorForm>
}

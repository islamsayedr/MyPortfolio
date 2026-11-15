import { Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { useLocale } from '../localization'
import { focusClass, primaryButtonClass } from '../ui'
import { deleteAboutExperience, deleteAboutSkill } from './admin.functions'
import type { HistoryRow, SkillRow } from './types'

export const aboutActionClass = `border border-ink/15 px-3 py-2 text-sm disabled:opacity-50 ${focusClass}`

export function AboutItemNotFound() {
  const { t } = useLocale()
  return <section><h1 className="mb-4 font-display text-2xl font-bold">{t('Content item not found')}</h1><Link className={`text-sm text-accent ${focusClass}`} to="/dashboard/about/brief">{t('Back to about management')}</Link></section>
}

type ListData<T> = { rows: T[]; total: number; page: number; pageSize: number }
export function AboutAdminList({ kind, result }: { kind: 'skills'; result: ListData<SkillRow> } | { kind: 'history'; result: ListData<HistoryRow> }) {
  const { t, number, month } = useLocale()
  const router = useRouter()
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const title = kind === 'skills' ? 'Skills & tools' : 'Work history'
  const listPath = kind === 'skills' ? '/dashboard/about/skills' : '/dashboard/about/history'
  return <section>
    <h1 className="sr-only">{t(title)}</h1>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted">{t('Changes are published immediately on the about page.')}</p>
      {kind === 'skills'
        ? <Link className={primaryButtonClass} to="/dashboard/about/skills/new" disabled={pending !== null}>{t('New skill')}</Link>
        : <Link className={primaryButtonClass} to="/dashboard/about/history/new" disabled={pending !== null}>{t('New work history entry')}</Link>}
    </div>
    {error && <p className="mb-4 text-sm text-accent" role="alert">{t(error)}</p>}
    {status && <p className="mb-4 text-sm text-muted" role="status">{t(status)}</p>}
    <ul className="space-y-3" aria-label={t(title)} aria-busy={pending !== null}>
      {result.rows.map(row => {
        const label = 'name' in row ? row.name : row.title + ' · ' + row.company
        return <li key={row.id} className="flex flex-wrap items-center justify-between gap-4 border border-ink/10 bg-white p-4">
          <div className="min-w-0">
            <p className="break-words text-sm font-medium">{label}</p>
            {'name' in row
              ? <p className="mt-2 text-xs text-muted">{t('Display order')}: {number(row.sort_order)}</p>
              : <p className="mt-2 text-xs text-muted">{month(row.start_month.slice(0, 7))} – {row.end_month ? month(row.end_month.slice(0, 7)) : t('Present')}</p>}
          </div>
          <div className="flex gap-2">
            {'name' in row
              ? <Link className={aboutActionClass} to="/dashboard/about/skills/$skillid/edit" params={{ skillid: row.id }} disabled={pending !== null} aria-label={t('Edit {item}', { item: label })}>{t('Edit')}</Link>
              : <Link className={aboutActionClass} to="/dashboard/about/history/$experienceid/edit" params={{ experienceid: row.id }} disabled={pending !== null} aria-label={t('Edit {item}', { item: label })}>{t('Edit')}</Link>}
            <button className={aboutActionClass} type="button" disabled={pending !== null} aria-label={t('Delete {item}', { item: label })} onClick={async () => {
              if (!window.confirm(t('Delete {item}? This cannot be undone.', { item: label }))) return
              setPending(row.id); setError(''); setStatus('')
              try {
                const remove = kind === 'skills' ? deleteAboutSkill : deleteAboutExperience
                await remove({ data: { id: row.id, updated_at: row.updated_at } })
                if (result.rows.length === 1 && result.page > 0) await router.navigate({ to: listPath, search: { page: result.page - 1 } })
                else await router.invalidate()
                setStatus('Content item deleted.')
              } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to delete about content.') }
              finally { setPending(null) }
            }}>{t(pending === row.id ? 'Deleting…' : 'Delete')}</button>
          </div>
        </li>
      })}
    </ul>
    {!result.rows.length && <p className="border border-ink/10 bg-white p-6 text-sm text-muted">{t('No content items on this page.')}</p>}
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
      <div className="flex gap-3 text-muted"><span>{t(title)} ({number(result.total)})</span><span>{t('Page {page}', { page: number(result.page + 1) })}</span></div>
      <div className="flex gap-3">
        {result.page > 0 && <Link className={aboutActionClass} to={listPath} search={{ page: result.page - 1 }} disabled={pending !== null}>{t('Previous')}</Link>}
        {(result.page + 1) * result.pageSize < result.total && <Link className={aboutActionClass} to={listPath} search={{ page: result.page + 1 }} disabled={pending !== null}>{t('Next')}</Link>}
      </div>
    </div>
  </section>
}

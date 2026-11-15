import { useRouterState } from '@tanstack/react-router'
import { localeFromMatches, translate } from './localization/locale'

export function NavigationLoader() {
  // A pending route can render before LocalizationProvider has mounted.
  const locale = useRouterState({ select: state => localeFromMatches(state.matches) })

  return <div className="flex min-h-[50vh] w-full items-center justify-center px-6 py-16" role="status" aria-live="polite" aria-busy="true">
    <div className="flex flex-col items-center gap-4 text-sm text-muted">
      <span className="size-9 animate-spin rounded-full border-2 border-accent/20 border-t-accent motion-reduce:animate-none" aria-hidden="true" />
      <span>{translate(locale, 'Loading page…')}</span>
    </div>
  </div>
}

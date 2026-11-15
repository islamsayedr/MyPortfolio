import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components'
import { useLocale, localizedHead, localeFromMatches } from '../localization'
import { ExperienceTimeline } from '../experience-timeline'
import { getAbout } from '../about/public.functions'
import { innerPageClass, sectionHeadingClass } from '../ui'

export const Route = createFileRoute('/about')({ loader: () => getAbout(), component: AboutPage, head: ({ matches }) => localizedHead(localeFromMatches(matches), 'About') })


function AboutPage() {
  const { t, number } = useLocale()
  const { brief, skills, history, unavailable } = Route.useLoaderData()
  const firstYear = history.length ? Math.min(...history.map(item => Number(item.start.slice(0, 4)))) : null
  if (unavailable) return <Page><main className={innerPageClass}><h1 className={sectionHeadingClass}>{t('About')}</h1><p className="mt-6 text-muted" role="status">{t('About content is temporarily unavailable. Please try again later.')}</p></main></Page>
  return <Page>
    <main className={innerPageClass}>
      <img className="mb-10 aspect-[16/7] w-full rounded-none object-cover md:mb-14 md:max-h-[430px]" src="/imgs/aboutImg.jpg" alt={t('Islam Sayed at his workspace')} />
      <div className="grid items-start gap-12 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
        <aside className="min-w-0 border-ink/10 lg:border-e lg:pe-8" aria-label={t('About and skills')}>
          <section aria-labelledby="brief-heading">
            <h2 className="mb-5 font-display text-[26px] leading-tight font-bold" id="brief-heading">{t('Brief summary')}</h2>
            <p className="whitespace-pre-line text-sm leading-[1.9] text-muted">{t(brief)}</p>
          </section>
          <section className="mt-9 border-t border-ink/10 pt-8" aria-labelledby="skills-heading">
            <h2 className="mb-5 font-display text-[26px] leading-tight font-bold" id="skills-heading">{t('Skills & tools')}</h2>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{skills.map(skill => <li className="border border-ink/10 bg-white px-2.5 py-1.5 text-xs text-muted" key={skill}>{t(skill)}</li>)}</ul>
          </section>
        </aside>

        <section className="min-w-0" aria-labelledby="history-heading">
          <div className="mb-9 border-b border-ink/10 pb-7">
            {firstYear !== null && <p className="mb-3 text-xs font-medium tracking-[1px] text-accent uppercase">{t('Designing since {year}', { year: number(firstYear, { useGrouping: false }) })}</p>}
            <h1 className={sectionHeadingClass} id="history-heading">{t('My history')}</h1>
          </div>
          {history.length ? <ExperienceTimeline items={history} /> : <p className="text-sm text-muted">{t('No work history listed yet.')}</p>}
        </section>
      </div>
    </main>
  </Page>
}

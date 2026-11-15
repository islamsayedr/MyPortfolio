import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeftLinear } from 'solar-icon-set'
import { Page } from '../components'
import { useLocale, localizedHead, localeFromMatches } from '../localization'
import { ReviewCard } from '../reviews'
import { getPublicTestimonials } from '../testimonials/public.functions'
import { testimonialSearch } from '../testimonials/validation'
import { backLinkClass, focusClass, innerPageClass, pageDescriptionClass, pageHeadingClass } from '../ui'

export const Route = createFileRoute('/reviews')({
  validateSearch: testimonialSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getPublicTestimonials({ data: deps }),
  component: ReviewsPage,
  head: ({ matches }) => localizedHead(localeFromMatches(matches), 'Client Reviews', 'Read what clients say about working with Islam Sayed on UI/UX and product design projects.'),
})

function ReviewsPage() {
  const { t, number } = useLocale()
  const result = Route.useLoaderData()
  return <Page>
    <main className={innerPageClass}>
      <header className="mb-8 md:mb-12">
        <Link className={backLinkClass} to="/"><ArrowLeftLinear className="rtl:rotate-180" size={18} aria-hidden="true" />{t('Back to home')}</Link>
        <h1 className={pageHeadingClass}>{t('Client reviews')}</h1>
        <p className={pageDescriptionClass}>{t('Kind words from the people I’ve worked with.')}</p>
      </header>
      {result.unavailable ? <p className="text-sm text-muted" role="status">{t('Testimonials are temporarily unavailable. Please try again later.')}</p> : <>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">{result.testimonials.map(review => <ReviewCard key={review.id} review={review} compact />)}</div>
        {!result.testimonials.length && <p className="text-sm text-muted">{t('No testimonials on this page.')}</p>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="text-muted">{t('Page {page}', { page: number(result.page + 1) })}</span>
          <div className="flex gap-3">
            {result.page > 0 && <Link className={`border border-ink/15 px-3 py-2 ${focusClass}`} to="/reviews" search={{ page: result.page - 1 }}>{t('Previous')}</Link>}
            {(result.page + 1) * result.pageSize < result.total && <Link className={`border border-ink/15 px-3 py-2 ${focusClass}`} to="/reviews" search={{ page: result.page + 1 }}>{t('Next')}</Link>}
          </div>
        </div>
      </>}
    </main>
  </Page>
}

import { useLocale } from './localization'
import type { PublicTestimonial } from './testimonials/types'

export function ReviewCard({ review, compact = false }: { review: PublicTestimonial; compact?: boolean }) {
  const { t } = useLocale()
  return <article className={`relative m-0 flex min-h-[340px] w-full min-w-0 flex-col rounded-none border border-accent/8 bg-linear-[135deg,#fff,#faf7f8] md:min-h-[360px] ${compact ? 'px-6 py-7 md:p-8' : 'px-6 py-8 md:px-16 md:py-12'}`}>
    <span className="pointer-events-none absolute top-3 end-5 font-display text-[100px] leading-none font-bold text-accent/5 md:end-9 md:text-[140px]" aria-hidden="true">“</span>
    <blockquote className={`relative m-0 min-h-0 flex-1 font-display leading-[1.55] font-bold text-pretty wrap-anywhere ${compact ? 'text-2xl' : 'text-[23px] md:text-[clamp(22px,2.6vw,32px)]'}`}><p className="m-0 whitespace-pre-line">{t(review.comment)}</p></blockquote>
    <div className="mt-8 min-w-0 border-t border-ink/5 pt-6 wrap-anywhere">
      <strong className="block font-medium"><bdi>{review.reviewer_name}</bdi></strong>
      {review.reviewer_title && <p className="mt-1 text-sm text-muted" dir="auto">{t(review.reviewer_title)}</p>}
      <p className="mt-1 text-xs text-muted">{t(review.country)}</p>
    </div>
  </article>
}

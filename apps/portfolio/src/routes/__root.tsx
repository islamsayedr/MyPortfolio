import { useEffect } from 'react'
import { createRootRoute, HeadContent, Outlet, Scripts, useRouterState } from '@tanstack/react-router'
import { LocalizationProvider } from '../localization'
import { getMeasurementId } from '../analytics.functions'
import { trackEvent } from '../analytics'
import { localeInfo, translate } from '../localization/locale'
import { getLocalization } from '../localization/request.functions'
import { getHeaderAccount } from '../auth/header.functions'
import { isDashboardPath } from '../server/hosts'
import '../styles.css'

export const Route = createRootRoute({
  loader: async ({ location }) => {
    const [localization, headerAccount, analytics] = await Promise.all([
      getLocalization(),
      getHeaderAccount({ data: { checkSession: !isDashboardPath(location.pathname) } }),
      getMeasurementId({ data: { path: location.pathname } }),
    ])
    return { ...localization, headerAccount, measurementId: analytics.measurementId }
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en-US'
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: translate(locale, 'The portfolio of Islam Sayed, a product designer based in Egypt.') },
        { property: 'og:title', content: `${translate(locale, 'Islam Sayed')} | ${translate(locale, 'Product Designer')}` },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: localeInfo(locale).intl.replace('-', '_') },
      ],
      links: [{ rel: 'icon', href: '/icons/favicon.svg' }],
    }
  },
  shellComponent: RootDocument,
})

function RootDocument() {
  const state = Route.useLoaderData()
  const info = localeInfo(state.locale)
  const pathname = useRouterState({ select: s => s.location.pathname })
  const measurementId = state.measurementId
  // Manual page_view (config below sets send_page_view:false) so SPA
  // navigations count once and dashboard/login never count.
  useEffect(() => {
    if (!measurementId || isDashboardPath(pathname)) return
    trackEvent('page_view', { page_path: pathname, page_location: window.location.href, page_title: document.title })
  }, [measurementId, pathname])
  return <LocalizationProvider state={state}>
    <html lang={info.intl} dir={info.direction} className="scroll-smooth motion-reduce:scroll-auto">
      <head>
        <HeadContent />
        {measurementId ? <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} />
          <script dangerouslySetInnerHTML={{ __html: `window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());\ngtag('config', '${measurementId}', { send_page_view: false });` }} />
        </> : null}
      </head>
      <body className="m-0 bg-paper font-sans text-base leading-normal text-ink rtl:font-arabic rtl:[&_:is(blockquote,strong)]:font-arabic rtl:[&_:is(h1,h2,h3)]:font-heading-arabic rtl:[&_:is(h1,h2,h3)]:font-bold rtl:[&_:is(h1,h2,h3)]:tracking-normal"><Outlet /><Scripts /></body>
    </html>
  </LocalizationProvider>
}

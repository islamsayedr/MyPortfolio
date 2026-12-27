// GA4 event helper. No-ops until the official gtag snippet is present
// (it is only rendered when GA_MEASUREMENT_ID is set and the route is
// public), so callers never need to check. Never send PII in params.
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', name, params)
}

export const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,}$/

import { createServerFn } from '@tanstack/react-start'
import { MEASUREMENT_ID_PATTERN } from './analytics'

// Returns the GA4 measurement ID for public routes only. Dashboard and
// login pages are never tracked. The ID comes from the GA_MEASUREMENT_ID
// Worker var; unset or malformed means analytics stays off entirely.
export const getMeasurementId = createServerFn({ method: 'GET' })
  .validator((data: { path: string }) => {
    if (!data || typeof data.path !== 'string') throw new Error('Invalid request.')
    return { path: data.path }
  })
  .handler(async ({ data }) => {
    const { isDashboardPath } = await import('./server/hosts')
    if (isDashboardPath(data.path)) return { measurementId: null }
    const { getBindings } = await import('./server/environment.server')
    const id = getBindings().GA_MEASUREMENT_ID?.trim()
    return { measurementId: id && MEASUREMENT_ID_PATTERN.test(id) ? id : null }
  })

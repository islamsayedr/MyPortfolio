import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { NavigationLoader } from './navigation-loader'

export function getRouter() {
  return createRouter({
    routeTree,
    defaultPreload: 'intent',
    defaultPendingComponent: NavigationLoader,
    defaultPendingMs: 150,
    defaultPendingMinMs: 200,
    scrollRestoration: true,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}

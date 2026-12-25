import { ViteSSG } from 'vite-ssg'
import { createPinia } from 'pinia'
import App from './App.vue'
import { routes } from './router'
import { createSiteI18n } from './i18n'
import { preparePage } from './seo'

export const createApp = ViteSSG(
  App,
  { routes, base: import.meta.env.BASE_URL },
  ({ app, router, routePath, head }) => {
    const path = import.meta.env.SSR ? (routePath ?? '/') : window.location.pathname
    const { lang } = router.resolve(path).meta
    app.use(createPinia())
    app.use(createSiteI18n(lang || 'en'))

    // Resolve data before both renderToString and client hydration.
    router.beforeResolve(async (to) => {
      if (!to.matched.length) throw new Error('Unknown page: ' + to.path)
      head.push(await preparePage(to))
    })
  },
  { hydration: import.meta.env.PROD },
)

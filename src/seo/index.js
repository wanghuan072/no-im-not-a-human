import { supportedLanguages } from '@/i18n'
import { getSEOFromLocale } from './composables'
import { getBlogByAddressBar, getBlogListSEO, getBlogSEO, getBlogsList } from '@/utils/blogUtils'
import { getGameByAddressBar, getGameData, getGameListSEO, getGameSEO, getGamesList } from '@/utils/gameUtils'

const origin = 'https://iamnotahuman.org'
const socialLocales = {
  en: 'en_US', zh: 'zh_CN', ja: 'ja_JP', ru: 'ru_RU', ko: 'ko_KR',
  de: 'de_DE', fr: 'fr_FR', es: 'es_ES', pt: 'pt_BR',
}

async function resolveContent({ meta, params }) {
  const { lang, page } = meta
  switch (page) {
    case 'Home':
      meta.homeGames = (await getGameData(lang)).filter(game => game.isHome === true)
      return getSEOFromLocale('home', lang)
    case 'GamesList':
      meta.list = await getGamesList(lang, { limit: 12 })
      return getGameListSEO(lang)
    case 'BlogList':
      meta.list = await getBlogsList(lang)
      return getBlogListSEO(lang)
    case 'BlogDetail':
      meta.item = await getBlogByAddressBar(params.slug, lang)
      return getBlogSEO(meta.item)
    case 'GameDetail':
      meta.item = await getGameByAddressBar(params.id, lang)
      return {
        ...getGameSEO(meta.item),
        image: meta.item?.imageUrl && origin + meta.item.imageUrl,
      }
    case 'Moonshine': {
      const { fieldGuide } = (await import(`../locales/${lang}.json`)).default
      return {
        title: `No I'm Not a Human – ${fieldGuide.title} & ${fieldGuide.quiz} | iamnotahuman.org`,
        description: fieldGuide.intro,
        image: origin + '/images/updates/moonshine.jpg',
      }
    }
    case 'Updates': {
      const { default: copy } = await import(`@/data/updates/${lang}.json`)
      meta.item = { copy, imageUrl: '/images/updates/guests.png' }
      const game = lang === 'zh' ? "寻找伪人 No I'm Not a Human" : "No I'm Not a Human"
      return {
        image: origin + meta.item.imageUrl,
        title: lang === 'en'
          ? "No I'm Not a Human Update - Patch Notes & Latest Changes | iamnotahuman.org"
          : `${game} – ${copy.seo} | iamnotahuman.org`,
        description: copy.description,
      }
    }
    default:
      return getSEOFromLocale(page.toLowerCase(), lang)
  }
}

export async function preparePage(route) {
  const { lang } = route.meta
  const seo = await resolveContent(route)
  if (import.meta.env.SSR && (route.meta.item === null || route.meta.list?.pagination.total === 0 ||
    route.meta.homeGames?.length === 0 || !seo.title || !seo.description)) {
    throw new Error('Missing page data: ' + route.path)
  }
  const path = lang === 'en' ? route.path : route.path.slice(lang.length + 1) || '/'
  const url = code => origin + (code === 'en' ? '' : '/' + code) + path
  const canonical = url(lang)
  const image = seo.image || origin + '/images/about-img.webp'
  return {
    htmlAttrs: { lang },
    title: seo.title,
    meta: [
      { name: 'description', content: seo.description },
      { name: 'keywords', content: seo.keywords || '' },
      { property: 'og:title', content: seo.title },
      { property: 'og:description', content: seo.description },
      { property: 'og:url', content: canonical },
      { property: 'og:image', content: image },
      { property: 'og:locale', content: socialLocales[lang] },
      { name: 'twitter:url', content: canonical },
      { name: 'twitter:title', content: seo.title },
      { name: 'twitter:description', content: seo.description },
      { name: 'twitter:image', content: image },
    ],
    link: [
      ...(route.meta.page === 'Home'
        ? [{ rel: 'preload', href: '/images/1.webp', as: 'image', fetchpriority: 'high' }]
        : []),
      { rel: 'canonical', href: canonical },
      ...supportedLanguages.map(code => ({ rel: 'alternate', hreflang: code, href: url(code) })),
      { rel: 'alternate', hreflang: 'x-default', href: url('en') },
    ],
  }
}

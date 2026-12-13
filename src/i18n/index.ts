import { createContext, useContext } from 'react'
import { en, type Strings } from './en'
import { es } from './es'

export type Locale = 'en' | 'es'

export const strings: Record<Locale, Strings> = { en, es }

/** Each language has its own URL: /es/ is Spanish, everything else is English. */
export function localeFromPath(path: string): Locale {
  return path === '/es' || path.startsWith('/es/') ? 'es' : 'en'
}

export type Page = 'home' | 'support' | 'case' | 'privacy'

/** The support page lives at /support/ (and /es/support/). */
export function pageFromPath(path: string): Page {
  if (/\/case\/me-alcanza\/?$/.test(path)) return 'case'
  if (/\/privacy\/?$/.test(path)) return 'privacy'
  return /\/support\/?$/.test(path) ? 'support' : 'home'
}

const PATHS: Record<Page, Record<Locale, string>> = {
  home: { en: '/', es: '/es/' },
  support: { en: '/support/', es: '/es/support/' },
  case: { en: '/case/me-alcanza/', es: '/es/case/me-alcanza/' },
  privacy: { en: '/privacy/', es: '/es/privacy/' },
}

export function pathFor(locale: Locale, page: Page = 'home'): string {
  return PATHS[page][locale]
}

export const UiContext = createContext<Strings>(en)

/** The interface strings for the language being shown. */
export function useUi(): Strings {
  return useContext(UiContext)
}

/** Remembers an explicit choice so the root page stops redirecting by browser language. */
export function rememberLocale(l: Locale) {
  try {
    localStorage.setItem('lang', l)
  } catch {
    // Storage can be blocked; the choice still applies to this visit.
  }
}

/** Keeps the document in step with the language, since the HTML file was loaded in the other one. */
export function applyLocale(l: Locale, page: Page = 'home') {
  const m =
    page === 'support'
      ? strings[l].support.meta
      : page === 'case'
        ? strings[l].caseStudy.meta
        : page === 'privacy'
          ? strings[l].privacy.meta
          : strings[l].meta
  document.documentElement.lang = l
  document.title = m.title
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', m.description)
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', `https://kreanto.dev${pathFor(l, page)}`)
}

import en from '@/data/profile.json'
import es from '@/data/profile.es.json'
import type { Locale } from '@/i18n'
import type { Profile } from '@/types'

/** English is the source; links and name are shared, text comes from the locale file. */
export const profiles: Record<Locale, Profile> = { en, es: { ...en, ...es } }

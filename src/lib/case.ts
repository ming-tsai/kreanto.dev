import en from '@/data/case.json'
import es from '@/data/case.es.json'
import { SHOW_TODO } from '@/components/todo'
import type { Locale } from '@/i18n'
import type { CaseStudyData } from '@/types'

/** English is the source; the Spanish file adds or replaces the text. */
export const cases: Record<Locale, CaseStudyData> = { en, es: { ...en, ...es } }

/** The link from the project list shows only once the page has its core text. */
export const hasCase = (c: CaseStudyData) => SHOW_TODO || Boolean(c.problem && c.solution)

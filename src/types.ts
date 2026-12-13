export const STATUSES = ['building', 'mvp', 'live', 'paused', 'archived'] as const

export type Status = (typeof STATUSES)[number]

export interface Project {
  id: string
  name: string
  /** Show the real name only once the project is finished. */
  revealName: boolean
  status: Status
  /** MVP launch year, set once status reaches mvp or live. */
  year: number | null
  description: string
  /** One small, concrete next step. */
  next?: string
  /** Last time you worked on it, as YYYY-MM-DD. */
  updated: string
  /** Deadline for the next step, as YYYY-MM-DD, or null for none. */
  nextBy: string | null
  /** Why it is paused. */
  reason?: string
  /** Main technologies used, shown as small tags. */
  stack?: string[]
  /** Launch date or milestone of a project whose name is still hidden. */
  launch?: string
  /** One line on what the project taught, mostly for archived ones. */
  learned?: string
  /** What kind of help the project needs, if any. */
  helpWith?: string
  /** Public link, once there is something to open. */
  url?: string
}

export interface Profile {
  name: string
  headline: string
  chips: string[]
  stack: string[]
  /** Short availability line, e.g. "Open to remote senior roles". Hidden until set. */
  availability?: string
  /** Link to the CV PDF. The button is hidden until set. */
  cv?: string
  /** Numbers or facts; an entry without a value is still pending. */
  highlights: { value?: string; label: string }[]
  /** What I take on and the steps after the first one. */
  work?: { take: string[]; steps: string[] }
  bio: string[]
  languages: { name: string; level: string }[]
  links: { label: string; href: string }[]
}

export interface CaseStudyData {
  /** My role and how long it took, e.g. "Solo, 4 months". Hidden until set. */
  role?: string
  problem?: string
  solution?: string
  /** The pieces of the system, in the order data flows through them. */
  architecture?: { title: string; text: string }[]
  /** Each decision: what I decided and why. */
  decisions?: { what: string; why: string }[]
  /** Result with figures. Hidden until set. */
  result?: string
}

import type { Status } from '@/types'

/**
 * Terminal-style heading for the projects list. The text is decoration: the
 * heading also carries a plain label for screen readers and search engines.
 */
export function commandFor(filter: Status | 'all'): string {
  if (filter === 'all') return 'git branch --list'
  if (filter === 'archived') return 'git branch --list --merged'
  return `git branch --list '${filter}/*'`
}

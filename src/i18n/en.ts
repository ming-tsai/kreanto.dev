import type { Status } from '@/types'

export const en = {
  hi: (name: string) => `Hi, I'm ${name}.`,
  projects: 'Projects',
  projectsIntro:
    'Names stay hidden until a project ships. Pick a status to filter the list.',
  filter: 'Filter by status',
  all: 'all',
  whoami: '# kreanto.dev / whoami',
  explorer: 'EXPLORER',
  linksHeading: 'LINKS',
  archivedCount: (n: number) => `${n} archived`,
  privacy: 'Privacy',
  terms: 'Terms',
  liveCount: (n: number) => `${n} live`,
  buildingCount: (n: number) => `${n} building`,
  hiddenName: 'Name hidden until the project is finished',
  why: 'why',
  next: 'next',
  by: (date: string) => `by ${date}`,
  updated: 'updated',
  link: 'link',
  lastTouched: 'last touched',
  overdue: 'overdue',
  status: {
    building: 'building',
    mvp: 'mvp',
    live: 'live',
    paused: 'paused',
    archived: 'archived',
  } satisfies Record<Status, string>,
  meta: {
    title: "Kreanto | Ming Tsai's project studio",
    description:
      "Ming Tsai, full-stack developer and team lead using AI for code quality. Kreanto: software ideas, what's being built, what works, what was archived.",
  },
  language: 'Language',
}

export type Strings = typeof en

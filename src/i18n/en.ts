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
  supportNav: 'support',
  supportTab: 'supports/',
  supportLink: 'ko-fi.link',
  support: {
    meta: {
      title: 'Support Kreanto | Kreanto',
      description:
        'Everything on Kreanto is free. If a project saved you an afternoon, you can leave a tip on Ko-fi.',
    },
    comment: '# supports/',
    title: 'Fuel the studio.',
    subtitle: 'No paywall, no pop-ups. Just a tip jar.',
    intro:
      'Everything here is free and stays free. But if a project saved you an afternoon, the tip jar is below. No pressure, no countdown timer.',
    waysCommand: '$ ls supports/',
    ways: 'Ways to donate',
    kofiTag: 'one-time or monthly',
    kofiText:
      'Ko-fi, but no coffee anymore. I like tea more. One-time or monthly, your call.',
    kofiCommand: '$ open ko-fi',
    kofiButton: 'Open Ko-fi',
    goesCommand: '$ cat where-it-goes.txt',
    goes: 'Where it goes',
    goesHosting: "The kreanto.dev domain and hosting (servers don't run on vibes)",
    goesFreeBefore: 'Keeping ',
    goesFreeAfter: ' free',
    goesBuilds: 'Late-night builds, powered by coffee',
    otherCommand: '$ git star --free',
    other: 'Other ways to help',
    otherBefore: 'Not the tipping type? No problem. A star on ',
    otherMiddle: ' or a share of ',
    otherAfter: ' helps just as much.',
  },
}

export type Strings = typeof en

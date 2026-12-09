import { useEffect, useMemo, useState } from 'react'
import { profiles } from '@/lib/profile'
import {
  applyLocale,
  localeFromPath,
  pathFor,
  rememberLocale,
  strings,
  UiContext,
  useUi,
  type Locale,
} from '@/i18n'
import { commandFor } from '@/lib/commands'
import { isOverdue, projectsByLocale } from '@/lib/projects'
import type { Project, Status } from '@/types'
import { Badge } from '@/components/ui/badge'

const DOT: Record<Status, string> = {
  building: 'bg-primary animate-pulse',
  mvp: 'bg-primary',
  live: 'bg-emerald-400',
  paused: 'bg-muted-foreground',
  archived: 'bg-muted-foreground',
}

const FILTER_ORDER = ['live', 'building', 'mvp', 'paused', 'archived'] as const

function Dot({ className }: { className: string }) {
  return <span aria-hidden className={`size-[7px] shrink-0 rounded-full ${className}`} />
}

function StatusBadge({
  status,
  year,
  overdue,
}: {
  status: Status
  year: number | null
  overdue: boolean
}) {
  const ui = useUi()
  // An overdue project stops pulsing, so a stalled one does not look active.
  const dot = overdue ? 'bg-muted-foreground' : DOT[status]
  return (
    <Badge
      variant="outline"
      className="h-auto gap-2 justify-self-start rounded-full border-white/14 px-2.5 py-1 font-mono text-xs"
    >
      <Dot className={dot} />
      {overdue ? ui.overdue : ui.status[status]}
      {year ? ` · ${year}` : null}
    </Badge>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const ui = useUi()
  const overdue = isOverdue(project)
  const archived = project.status === 'archived'
  const finished = project.status === 'paused'
  const nameClass = 'font-mono text-[15px]'
  const nextLine =
    finished && project.reason
      ? `${ui.why}: ${project.reason}`
      : project.next
        ? `${ui.next}: ${project.next}${project.nextBy ? ` (${ui.by(project.nextBy)})` : ''}`
        : null
  return (
    <article
      className={`flex flex-col gap-2 border-t border-white/[0.07] p-4 first:border-t-0 xl:grid xl:grid-cols-[130px_minmax(0,1fr)_170px] xl:items-start xl:gap-5 xl:px-5 xl:py-[18px] ${
        archived ? '' : 'bg-card'
      } ${overdue ? 'opacity-70' : ''}`}
    >
      <StatusBadge
        status={project.status}
        year={project.year}
        overdue={overdue}
      />
      <div className="flex min-w-0 flex-col gap-1.5">
        {project.revealName && project.url ? (
          <a
            className={`${nameClass} text-primary hover:underline`}
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {project.name}
          </a>
        ) : project.revealName ? (
          <span className={nameClass}>{project.name}</span>
        ) : (
          <span
            className={`${nameClass} inline-flex items-center gap-1 whitespace-nowrap`}
            role="img"
            aria-label={ui.hiddenName}
          >
            ⎇
            <span className="inline-block h-[15px] w-24 rounded-[3px] bg-foreground" />
          </span>
        )}
        <p
          className={`text-sm leading-normal ${archived ? 'text-[#a3a8b0]' : ''}`}
        >
          {project.description}
        </p>
        {nextLine ? (
          <p className="font-mono text-xs leading-normal text-muted-foreground">
            {nextLine}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 font-mono text-xs text-muted-foreground">
        {project.stack?.length ? (
          <p className="leading-relaxed">{project.stack.join(' · ')}</p>
        ) : null}
        <p>
          {archived
            ? `${ui.lastTouched} ${project.updated.slice(0, 4)}`
            : `${ui.updated} ${project.updated}`}
        </p>
      </div>
    </article>
  )
}

function WindowDots() {
  return (
    <div className="hidden items-center gap-2 px-[18px] sm:flex" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-[11px] rounded-full bg-[#2a2f38]" />
      ))}
    </div>
  )
}

function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="14" fill="#12151a" stroke="#2a2f38" strokeWidth="1.5" />
      <path d="M19 20L32 32L19 44" fill="none" stroke="#f5a524" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 18V46" fill="none" stroke="#f5a524" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

const LANGUAGES: { code: Locale; label: string; name: string }[] = [
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'en', label: 'EN', name: 'English' },
]

function LanguageSwitch({
  locale,
  onChange,
}: {
  locale: Locale
  onChange: (l: Locale) => void
}) {
  const ui = useUi()
  return (
    <nav
      aria-label={ui.language}
      className="relative grid grid-cols-2 rounded-full border border-white/12 p-1 text-[13px]"
    >
      {/* The highlight slides between the two options. */}
      <span
        aria-hidden
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-muted transition-transform duration-300 ease-out motion-reduce:transition-none ${
          locale === 'en' ? 'translate-x-full' : ''
        }`}
      />
      {LANGUAGES.map((l) => (
        <a
          key={l.code}
          href={pathFor[l.code]}
          hrefLang={l.code}
          lang={l.code}
          aria-label={l.name}
          aria-current={l.code === locale ? 'true' : undefined}
          onClick={(e) => {
            // Let modified clicks open a new tab; otherwise switch in place.
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
            e.preventDefault()
            if (l.code !== locale) onChange(l.code)
          }}
          className={`relative px-3.5 py-1.5 text-center tracking-wider transition-colors duration-300 ${
            l.code === locale
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {l.label}
        </a>
      ))}
    </nav>
  )
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() =>
    localeFromPath(window.location.pathname),
  )
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [tab, setTab] = useState<'readme' | 'projects'>('readme')
  const ui = strings[locale]
  const profile = profiles[locale]
  const projects = projectsByLocale[locale]
  const active = projects.filter((p) => p.status !== 'archived')
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: projects.length }
    for (const p of projects) c[p.status] = (c[p.status] ?? 0) + 1
    return c
  }, [projects])
  const filters = ['all', ...FILTER_ORDER.filter((s) => counts[s])] as const
  const rows =
    filter === 'all' ? projects : projects.filter((p) => p.status === filter)

  // The back and forward buttons move between /es/ and /.
  useEffect(() => {
    const onPop = () => {
      const l = localeFromPath(window.location.pathname)
      applyLocale(l)
      setLocale(l)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // The tab strip follows the section in view.
  useEffect(() => {
    const projectsEl = document.getElementById('projects')
    if (!projectsEl) return
    const onScroll = () =>
      setTab(
        projectsEl.getBoundingClientRect().top < window.innerHeight * 0.4
          ? 'projects'
          : 'readme',
      )
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function changeLocale(l: Locale) {
    rememberLocale(l)
    applyLocale(l)
    window.history.pushState(null, '', pathFor[l])
    setLocale(l)
  }

  const tabClass = (on: boolean) =>
    `flex-none px-4 py-3.5 hover:no-underline sm:px-[18px] ${
      on
        ? 'border-t-2 border-primary bg-[#0f1217] text-foreground'
        : 'border-t-2 border-transparent text-muted-foreground'
    }`
  const chip =
    'rounded-lg border border-white/12 px-2.5 py-1.5 sm:px-3'

  return (
    <UiContext.Provider value={ui}>
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-5 sm:gap-7 sm:px-12 sm:py-10">
        <header className="flex items-center justify-between gap-3">
          <a
            href={pathFor[locale]}
            className="flex items-center gap-2.5 font-mono text-sm text-primary sm:gap-3 sm:text-[15px]"
          >
            <Logo className="size-8 sm:size-9" />
            kreanto.dev
          </a>
          <LanguageSwitch locale={locale} onChange={changeLocale} />
        </header>

        <div className="overflow-hidden rounded-[14px] border border-white/10 bg-[#0f1217]">
          <div className="flex items-stretch overflow-x-auto border-b border-white/[0.08] bg-card font-mono text-[13px]">
            <WindowDots />
            <a href="#readme" className={tabClass(tab === 'readme')}>
              README.md
            </a>
            <a href="#projects" className={tabClass(tab === 'projects')}>
              projects/
            </a>
          </div>

          <div className="flex items-stretch">
            <aside className="hidden w-[230px] flex-none flex-col gap-1.5 border-r border-white/[0.08] px-4 py-5 font-mono text-[13px] text-muted-foreground lg:flex">
              <div className="mb-2 text-[11px] tracking-[0.12em]">
                {ui.explorer}
              </div>
              <div className="text-foreground">▾ kreanto</div>
              <a href="#readme" className="pl-4 text-primary hover:no-underline">
                README.md
              </a>
              <div className="pl-4">▾ projects/</div>
              {active.map((p) => (
                <div key={p.id} className="flex items-center gap-2 pl-8">
                  <Dot className={DOT[p.status]} />
                  {p.id}
                </div>
              ))}
              {counts.archived ? (
                <div className="pl-4">+ {counts.archived} archived</div>
              ) : null}
              <div className="mt-[18px] text-[11px] tracking-[0.12em]">
                {ui.linksHeading}
              </div>
              {profile.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pl-4"
                >
                  {l.label} ↗
                </a>
              ))}
            </aside>

            <main className="flex min-w-0 flex-1 flex-col gap-10 px-5 py-7 sm:px-8 md:gap-14 md:px-14 md:py-12">
              <section id="readme" className="flex flex-col gap-[18px] md:gap-5">
                <p className="font-mono text-xs text-muted-foreground sm:text-[13px]">
                  {ui.whoami}
                </p>
                <h1 className="text-[34px] leading-[1.12] font-semibold tracking-[-0.02em] md:text-[52px] md:leading-[1.08]">
                  {ui.hi(profile.name)}
                  <br />
                  <span className="text-muted-foreground">
                    {profile.headline}
                  </span>
                </h1>
                <ul className="flex flex-wrap gap-2 font-mono text-xs sm:gap-2.5 sm:text-[13px]">
                  {profile.chips.map((c) => (
                    <li key={c} className={chip}>
                      {c}
                    </li>
                  ))}
                </ul>
                <div className="mt-2 text-base leading-[1.6] text-[#a3a8b0] md:columns-2 md:gap-x-8 md:leading-[1.65] [&>p]:mb-3.5 md:[&>p]:mb-4 [&>p]:break-inside-avoid">
                  {profile.bio.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <ul className="flex gap-5 font-mono text-sm lg:hidden">
                  {profile.links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {l.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="font-mono text-xs text-muted-foreground sm:text-[13px]">
                  {profile.languages.map((l) => l.name).join(' · ')}
                </p>
              </section>

              <section
                id="projects"
                className="flex flex-col gap-4"
                aria-labelledby="projects-heading"
              >
                <h2
                  id="projects-heading"
                  className="font-mono text-sm font-normal text-muted-foreground"
                >
                  <span className="sr-only">{ui.projects}</span>
                  <span aria-hidden>$ {commandFor(filter)}</span>
                </h2>
                <p className="text-sm leading-normal text-muted-foreground">
                  {ui.projectsIntro}
                </p>
                <div
                  role="group"
                  aria-label={ui.filter}
                  className="flex flex-wrap gap-2"
                >
                  {filters.map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={k === filter}
                      onClick={() => setFilter(k)}
                      className={`min-h-9 cursor-pointer rounded-full border px-3.5 py-2 font-mono text-[13px] ${
                        k === filter
                          ? 'border-primary/50 bg-muted text-foreground'
                          : 'border-white/12 bg-transparent text-[#a3a8b0] hover:text-foreground'
                      }`}
                    >
                      {k === 'all' ? ui.all : ui.status[k]}{' '}
                      <span className="opacity-70">{counts[k]}</span>
                    </button>
                  ))}
                </div>
                <div className="overflow-hidden rounded-xl border border-white/10">
                  {rows.map((p) => (
                    <ProjectRow key={p.id} project={p} />
                  ))}
                </div>
              </section>
            </main>
          </div>

          <footer className="flex flex-wrap gap-x-4 gap-y-1 bg-primary px-4 py-2.5 font-mono text-xs text-primary-foreground sm:gap-x-6 sm:px-5 sm:py-2">
            <span>⎇ main</span>
            {counts.live ? <span>✓ {ui.liveCount(counts.live)}</span> : null}
            {counts.building ? (
              <span>● {ui.buildingCount(counts.building)}</span>
            ) : null}
            {counts.archived ? (
              <span>{ui.archivedCount(counts.archived)}</span>
            ) : null}
            <a
              href="https://mealcanza.kreanto.dev/privacidad"
              className="underline-offset-2 hover:underline sm:ml-auto"
            >
              {ui.privacy}
            </a>
            <a
              href="https://mealcanza.kreanto.dev/terminos"
              className="underline-offset-2 hover:underline"
            >
              {ui.terms}
            </a>
            <span className="hidden sm:inline">
              © {new Date().getFullYear()} Kreanto
            </span>
          </footer>
        </div>
        <p className="text-center font-mono text-xs text-muted-foreground sm:hidden">
          © {new Date().getFullYear()} Kreanto
        </p>
      </div>
    </UiContext.Provider>
  )
}

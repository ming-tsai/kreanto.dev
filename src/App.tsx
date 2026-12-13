import { useEffect, useMemo, useRef, useState } from 'react'
import { profiles } from '@/lib/profile'
import {
  applyLocale,
  localeFromPath,
  pageFromPath,
  pathFor,
  rememberLocale,
  strings,
  UiContext,
  useUi,
  type Locale,
  type Page,
} from '@/i18n'
import { commandFor } from '@/lib/commands'
import { isOverdue, projectsByLocale } from '@/lib/projects'
import type { Project, Status } from '@/types'
import { Badge } from '@/components/ui/badge'
import { EMAIL, mailto } from '@/lib/site'
import { ContactSection, ContactStrip, MailIcon } from '@/components/contact'
import { SHOW_TODO, Todo } from '@/components/todo'
import { CaseStudy } from '@/components/case-study'
import { Privacy } from '@/components/privacy'
import { cases, hasCase } from '@/lib/case'
import { Highlights, WorkWithMe, hasWork } from '@/components/work'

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

function ProjectRow({ project, locale }: { project: Project; locale: Locale }) {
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
      id={`row-${project.id}`}
      className={`scroll-mt-16 flex flex-col gap-2 border-t border-white/[0.07] p-4 first:border-t-0 xl:grid xl:grid-cols-[130px_minmax(0,1fr)_150px] xl:items-start xl:gap-5 xl:px-5 xl:py-[18px] ${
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
        {!project.revealName ? (
          <p className="text-[13px] leading-normal text-[#a3a8b0]">
            {ui.hiddenNote}
            {project.launch ? ` ${ui.launch} ${project.launch}` : null}
          </p>
        ) : null}
        {nextLine ? (
          <p className="font-mono text-xs leading-normal text-muted-foreground">
            {nextLine}
          </p>
        ) : null}
        {project.id === 'me-alcanza' && hasCase(cases[locale]) ? (
          <a
            href={ui.casePath}
            className="inline-flex min-h-11 items-center self-start font-mono text-[13px]"
          >
            {ui.caseLink}
          </a>
        ) : null}
        {archived && (project.learned || SHOW_TODO) ? (
          <p className="text-[13px] leading-normal text-[#a3a8b0]">
            <span className="font-mono text-muted-foreground">{ui.learned}</span>{' '}
            {project.learned ?? <Todo>what I learned / why it closed</Todo>}
          </p>
        ) : null}
        {!archived && project.helpWith ? (
          <p className="flex flex-wrap items-center gap-2 text-[13px] text-[#a3a8b0]">
            <span className="rounded-full border border-primary/60 px-2.5 py-[3px] font-mono text-xs text-primary">
              {ui.helpWith}
            </span>
            {project.helpWith}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 font-mono text-xs text-muted-foreground">
        {project.stack?.length ? (
          <p className="flex flex-wrap gap-x-1.5 leading-relaxed">
            {project.stack.map((t, i) => (
              <span key={t} className="whitespace-nowrap">
                {i > 0 ? '· ' : ''}
                {t}
              </span>
            ))}
          </p>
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

/** The three window dots. Once the page header is out of view, the middle one becomes the logo. */
function WindowDots({
  homeHref,
  onHome,
}: {
  homeHref?: string
  onHome?: (e: React.MouseEvent<HTMLAnchorElement>) => void
}) {
  const dot = 'hidden size-4 flex-none rounded-full bg-[#2a2f38] sm:block'
  return (
    <div
      className={`flex flex-none items-center gap-2.5 sm:w-[102px] sm:px-0 sm:pl-[18px] ${
        homeHref ? 'px-3' : ''
      }`}
    >
      <span aria-hidden className={dot} />
      {homeHref ? (
        <a
          href={homeHref}
          onClick={onHome}
          aria-label="kreanto.dev"
          className="-m-1.5 flex flex-none p-1.5 hover:no-underline"
        >
          <Logo round className="size-5 sm:size-4" />
        </a>
      ) : (
        <span aria-hidden className={dot} />
      )}
      <span aria-hidden className={dot} />
    </div>
  )
}

/** `round` makes it an amber circle with a dark symbol, which stays readable in the tab bar. */
function Logo({ className, round = false }: { className?: string; round?: boolean }) {
  const mark = round ? '#12151a' : '#f5a524'
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden>
      <rect
        width="64"
        height="64"
        rx={round ? 32 : 14}
        fill={round ? '#f5a524' : '#12151a'}
        stroke={round ? 'none' : '#2a2f38'}
        strokeWidth="1.5"
      />
      <path d="M19 20L32 32L19 44" fill="none" stroke={mark} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 18V46" fill="none" stroke={mark} strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

const KOFI_URL = 'https://ko-fi.com/kreanto'

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

function FolderIcon() {
  return (
    <Icon>
      <path d="M1.8 4.2h4l1.4 1.6h7v7.4H1.8z" />
    </Icon>
  )
}

function FileIcon() {
  return (
    <Icon>
      <path d="M4 1.8h5l3 3v9.4H4z" />
      <path d="M9 1.8v3h3" />
    </Icon>
  )
}

function GithubIcon() {
  return (
    <Icon>
      <circle cx="4.5" cy="3.5" r="1.6" />
      <circle cx="4.5" cy="12.5" r="1.6" />
      <circle cx="11.5" cy="6" r="1.6" />
      <path d="M4.5 5.1v5.8M11.5 7.6c0 2.4-2.6 2.2-7 3" />
    </Icon>
  )
}

function LinkedinIcon() {
  return (
    <Icon>
      <rect x="2" y="5" width="12" height="8" rx="1.5" />
      <path d="M6 5V3.5A1 1 0 0 1 7 2.5h2a1 1 0 0 1 1 1V5" />
      <path d="M2 9h12" />
    </Icon>
  )
}

const LINK_ICONS: Record<string, () => React.ReactNode> = {
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
}

function KofiIcon() {
  return (
    <Icon>
      <path d="M3 6h7v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" />
      <path d="M10 7h1a1.3 1.3 0 0 1 0 2.6h-1" />
      <path d="M5 2.5v1.2M7.5 2v1.6" />
    </Icon>
  )
}

function Support() {
  const ui = useUi()
  const t = ui.support
  const card =
    'flex flex-col gap-4 rounded-xl border border-white/10 bg-card p-[18px] md:p-6'
  const cmd = 'font-mono text-sm font-normal text-muted-foreground'
  return (
    <>
      <section className="flex flex-col gap-[18px]">
        <p className="font-mono text-xs text-muted-foreground sm:text-[13px]">
          {t.comment}
        </p>
        <h1 className="text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[52px]">
          {t.title}
          <br />
          <span className="text-muted-foreground">{t.subtitle}</span>
        </h1>
        <p className="max-w-[620px] text-base leading-[1.65] text-[#a3a8b0]">
          {t.intro}
        </p>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="ways">
        <h2 id="ways" className={cmd}>
          <span className="sr-only">{t.ways}</span>
          <span aria-hidden>{t.waysCommand}</span>
        </h2>
        <article className={`${card} md:max-w-[536px]`}>
          <div className="flex items-center justify-between gap-2.5 font-mono text-xs text-muted-foreground">
            <span>{ui.supportLink}</span>
            <span className="rounded-full border border-white/14 px-2.5 py-[3px]">
              {t.kofiTag}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <svg
              width="40"
              height="40"
              viewBox="0 0 48 48"
              fill="none"
              stroke="#f5a524"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M8 20h24v10a10 10 0 0 1-10 10h-4A10 10 0 0 1 8 30V20z" />
              <path d="M32 24h4a4 4 0 0 1 0 8h-4" />
              <path d="M14 10v4M20 8v6M26 10v4" />
            </svg>
            <h3 className="text-2xl font-semibold tracking-[-0.01em]">Ko-fi</h3>
          </div>
          <p className="text-[15px] leading-[1.55] text-[#a3a8b0]">
            {t.kofiText}
          </p>
          <p className="font-mono text-[13px] text-muted-foreground">
            {t.kofiCommand}
          </p>
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center self-start rounded-[10px] border border-primary px-5 font-mono text-sm hover:bg-primary hover:text-primary-foreground hover:no-underline"
          >
            {t.kofiButton} ↗
          </a>
        </article>
      </section>

      <section className="flex flex-col gap-3.5" aria-labelledby="goes">
        <h2 id="goes" className={cmd}>
          <span className="sr-only">{t.goes}</span>
          <span aria-hidden>{t.goesCommand}</span>
        </h2>
        <ul className="flex flex-col gap-2.5 text-[15px] leading-normal">
          {[
            <>{t.goesHosting}</>,
            <>
              {t.goesFreeBefore}
              <a href="https://mealcanza.do" target="_blank" rel="noopener noreferrer">
                Me Alcanza
              </a>
              {t.goesFreeAfter}
            </>,
            <>{t.goesBuilds}</>,
          ].map((item, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden className="font-mono text-emerald-400">
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="flex flex-col gap-3 rounded-xl border border-white/10 p-[18px] md:p-6"
        aria-labelledby="other"
      >
        <h2 id="other" className={cmd}>
          <span className="sr-only">{t.other}</span>
          <span aria-hidden>{t.otherCommand}</span>
        </h2>
        <p className="text-[15px] leading-relaxed text-[#a3a8b0]">
          {t.otherBefore}
          <a
            href="https://github.com/ming-tsai/kreanto.dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          {t.otherMiddle}
          <a href="https://mealcanza.do">Me Alcanza</a>
          {t.otherAfter}
        </p>
        <p className="text-[15px] leading-relaxed text-[#a3a8b0]">
          {t.collab} <a href={mailto()}>{EMAIL}</a>
        </p>
      </section>
    </>
  )
}

const LANGUAGES: { code: Locale; label: string; name: string }[] = [
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'en', label: 'EN', name: 'English' },
]

function LanguageSwitch({
  locale,
  page,
  onChange,
  compact = false,
}: {
  locale: Locale
  page: Page
  onChange: (l: Locale) => void
  /** A smaller switch for the sticky tab bar. */
  compact?: boolean
}) {
  const ui = useUi()
  return (
    <nav
      aria-label={ui.language}
      className={`relative grid grid-cols-2 rounded-full border border-white/12 ${
        compact ? 'p-0.5 text-[11px] sm:text-xs' : 'p-1 text-[13px]'
      }`}
    >
      {/* The highlight slides between the two options. */}
      <span
        aria-hidden
        className={`absolute rounded-full bg-muted transition-transform duration-300 ease-out motion-reduce:transition-none ${
          compact
            ? 'inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)]'
            : 'inset-y-1 left-1 w-[calc(50%-0.25rem)]'
        } ${locale === 'en' ? 'translate-x-full' : ''}`}
      />
      {LANGUAGES.map((l) => (
        <a
          key={l.code}
          href={pathFor(l.code, page)}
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
          className={`relative text-center tracking-wider transition-colors duration-300 ${
            compact ? 'px-2 py-1 sm:px-2.5 sm:py-1.5' : 'px-3.5 py-1.5'
          } ${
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

type Section = 'readme' | 'work' | 'projects' | 'contact'

export default function App() {
  const [locale, setLocale] = useState<Locale>(() =>
    localeFromPath(window.location.pathname),
  )
  const [page, setPage] = useState<Page>(() =>
    pageFromPath(window.location.pathname),
  )
  const tabsRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  // Once the page header scrolls out of view, the logo and the language switch move into the tab bar.
  const [stuck, setStuck] = useState(false)
  const [fade, setFade] = useState(false)
  // The fade at the right edge of the tab strip shows while there are more tabs to scroll to.
  const updateFade = () => {
    const el = tabsRef.current
    if (el) setFade(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [tab, setTab] = useState<Section>('readme')
  const onSupport = page === 'support'
  const onCase = page === 'case'
  const onPrivacy = page === 'privacy'
  const onSub = onCase || onPrivacy
  const ui = strings[locale]
  const profile = profiles[locale]
  const projects = projectsByLocale[locale]
  const showWork = hasWork(profile)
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
      const p = pageFromPath(window.location.pathname)
      applyLocale(l, p)
      setLocale(l)
      setPage(p)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // A link such as /#projects loads the page first, so the section only exists after React
  // renders. Scroll to it then, and again if the hash changes while on the home page.
  useEffect(() => {
    if (page !== 'home') return
    const go = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (id) document.getElementById(id)?.scrollIntoView()
    }
    go()
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [page])

  // On a narrow screen the tab strip scrolls sideways, so keep the open tab in view.
  useEffect(() => {
    const strip = tabsRef.current
    const el = strip?.querySelector<HTMLElement>('[data-active="true"]')
    if (!strip || !el) return
    strip.scrollTo({
      left: el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2,
      behavior: 'smooth',
    })
  }, [page, tab, locale])

  useEffect(updateFade, [page, locale])

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // The tab strip and the explorer follow the section in view.
  useEffect(() => {
    if (page !== 'home') return
    const ids: Section[] = ['readme', 'work', 'projects', 'contact']
    const visible = new Set<string>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target.id)
        else visible.delete(e.target.id)
      }
      const on = ids.filter((id) => visible.has(id))
      if (on.length) setTab(on[on.length - 1])
    })
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [page, showWork])

  function changeLocale(l: Locale) {
    rememberLocale(l)
    applyLocale(l, page)
    window.history.pushState(null, '', pathFor(l, page))
    setLocale(l)
  }

  // On the home page the logo scrolls back to the top; on the other pages it is a normal link.
  const toTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (page !== 'home' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
    window.history.replaceState(null, '', pathFor(locale))
  }

  const tabClass = (on: boolean) =>
    `flex min-h-11 flex-none items-center px-3 hover:no-underline sm:px-[18px] ${
      on
        ? 'border-t-2 border-primary bg-[#0f1217] text-foreground'
        : 'border-t-2 border-transparent text-muted-foreground'
    }`
  const tabProps = (on: boolean) => ({
    className: tabClass(on),
    'data-active': on ? 'true' : undefined,
  })
  const chip =
    'rounded-lg border border-white/12 px-2.5 py-1.5 sm:px-3'

  // Section links: on the support page they go back to the home page.
  const home = (id: Section) => (onSupport ? `${pathFor(locale)}#${id}` : `#${id}`)
  const navItem = (id: Section | null, indent: string) =>
    `flex min-h-8 items-center gap-2 px-1 hover:text-foreground hover:no-underline ${indent} ${
      id && !onSupport && tab === id ? 'text-primary' : 'text-muted-foreground'
    }`

  return (
    <UiContext.Provider value={ui}>
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-5 sm:gap-7 sm:px-12 sm:py-10">
        <header ref={headerRef} className="flex items-center justify-between gap-3">
          <a
            href={pathFor(locale)}
            className="flex items-center gap-2.5 font-mono text-sm text-primary sm:gap-3 sm:text-[15px]"
          >
            <Logo className="size-8 sm:size-9" />
            kreanto.dev
          </a>
          <div inert={stuck}>
            <LanguageSwitch locale={locale} page={page} onChange={changeLocale} />
          </div>
        </header>

        <div className="overflow-clip rounded-[14px] border border-white/10 bg-[#0f1217]">
          <div className="sticky top-0 z-20 flex items-stretch border-b border-white/[0.08] bg-card font-mono text-[13px]">
          <WindowDots homeHref={stuck ? pathFor(locale) : undefined} onHome={toTop} />
          <div className="relative min-w-0 flex-1">
          <div ref={tabsRef} onScroll={updateFade} className="flex items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {onSub ? (
              <>
                <a href={pathFor(locale)} {...tabProps(false)}>
                  README.md
                </a>
                <a href={`${pathFor(locale)}#projects`} {...tabProps(false)}>
                  projects/
                </a>
                <span {...tabProps(true)}>
                  {onPrivacy ? ui.privacy.tab : ui.caseStudy.tab}
                </span>
              </>
            ) : null}
            {onSub ? null : (
            <>
            <a
              href={onSupport ? pathFor(locale) : '#readme'}
              {...tabProps(!onSupport && tab === 'readme')}
            >
              README.md
            </a>
            {showWork ? (
              <a
                href={onSupport ? `${pathFor(locale)}#work` : '#work'}
                {...tabProps(!onSupport && tab === 'work')}
              >
                work-with-me.md
              </a>
            ) : null}
            <a
              href={onSupport ? `${pathFor(locale)}#projects` : '#projects'}
              {...tabProps(!onSupport && tab === 'projects')}
            >
              projects/
            </a>
            <a
              href={pathFor(locale, 'support')}
              {...tabProps(onSupport)}
            >
              {ui.supportTab}
            </a>
            </>
            )}
          </div>
          {fade ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-card to-transparent sm:hidden"
            />
          ) : null}
          </div>
          {stuck ? (
            <div className="flex flex-none items-center px-2 sm:px-[18px]">
              <LanguageSwitch locale={locale} page={page} onChange={changeLocale} compact />
            </div>
          ) : null}
          </div>

          <div className="flex items-stretch">
            {onSub ? null : (
            <div className="hidden w-[230px] flex-none border-r border-white/[0.08] lg:block">
              <aside className="sticky top-16 flex flex-col gap-0.5 px-3 py-5 font-mono text-[13px] text-muted-foreground">
                <div className="mx-1 mb-2 text-[11px] tracking-[0.12em]">
                  {ui.explorer}
                </div>
                <div className="flex min-h-8 items-center gap-2 px-1 text-foreground">
                  ▾ <FolderIcon />
                  kreanto
                </div>
                <a href={home('readme')} className={navItem('readme', 'pl-4')}>
                  <FileIcon />
                  README.md
                </a>
                {showWork ? (
                  <a href={home('work')} className={navItem('work', 'pl-4')}>
                    <FileIcon />
                    work-with-me.md
                  </a>
                ) : null}
                <a href={home('projects')} className={navItem('projects', 'pl-4')}>
                  ▾ <FolderIcon />
                  projects/
                </a>
                {active.map((p) => (
                  <a
                    key={p.id}
                    href={onSupport ? `${pathFor(locale)}#row-${p.id}` : `#row-${p.id}`}
                    onClick={() => setFilter('all')}
                    className={navItem(null, 'pl-8')}
                  >
                    <Dot className={DOT[p.status]} />
                    {p.id}
                  </a>
                ))}
                {counts.archived ? (
                  <a
                    href={home('projects')}
                    onClick={() => setFilter('archived')}
                    className={navItem(null, 'pl-8')}
                  >
                    {ui.archivedMore(counts.archived)}
                  </a>
                ) : null}
                <a
                  href={pathFor(locale, 'support')}
                  className={`${navItem(null, 'pl-4')} ${onSupport ? 'text-primary' : 'text-foreground'}`}
                >
                  ▾ <FolderIcon />
                  {ui.supportTab}
                </a>
                <a
                  href={KOFI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={navItem(null, 'pl-8')}
                >
                  <KofiIcon />
                  {ui.supportLink} ↗
                </a>
                <div className="mx-1 mt-[18px] mb-1.5 text-[11px] tracking-[0.12em]">
                  {ui.linksHeading}
                </div>
                <a href={home('contact')} className={navItem('contact', 'pl-4')}>
                  <MailIcon className="size-3.5" />
                  {ui.contactFile}
                </a>
                {profile.links.map((l) => {
                  const LinkIcon = LINK_ICONS[l.label]
                  return (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={navItem(null, 'pl-4')}
                    >
                      {LinkIcon ? <LinkIcon /> : null}
                      {l.label} ↗
                    </a>
                  )
                })}
              </aside>
            </div>
            )}

            <main className="flex min-w-0 flex-1 flex-col gap-12 px-5 py-7 sm:px-8 md:gap-16 md:px-14 md:py-12">
              {onSupport ? (
                <Support />
              ) : onPrivacy ? (
                <Privacy locale={locale} />
              ) : onCase ? (
                <CaseStudy locale={locale} links={profile.links} />
              ) : (
                <>
                  <section id="readme" className="flex scroll-mt-16 flex-col gap-[18px] md:gap-[22px]">
                    <p className="font-mono text-xs text-muted-foreground sm:text-[13px]">
                      {ui.whoami}
                    </p>
                    <h1 className="text-[34px] leading-[1.12] font-semibold tracking-[-0.02em] md:text-[52px] md:leading-[1.08]">
                      {ui.hi(profile.name)}
                      <br />
                      <span className="text-muted-foreground">{profile.headline}</span>
                    </h1>
                    <ul className="flex flex-wrap items-center gap-2 font-mono text-xs sm:gap-2.5 sm:text-[13px]">
                      {profile.chips.map((c) => (
                        <li key={c} className={chip}>
                          {c}
                        </li>
                      ))}
                      {profile.availability ? (
                        <li className="rounded-full border border-emerald-400/50 px-3 py-[5px] text-emerald-300">
                          ● {profile.availability}
                        </li>
                      ) : SHOW_TODO ? (
                        <li>
                          <Todo>availability status</Todo>
                        </li>
                      ) : null}
                    </ul>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 font-mono text-[13px]">
                      <span className="text-muted-foreground">{ui.stackLabel}</span>
                      <span className="inline-flex min-h-11 flex-wrap items-center gap-x-1.5 font-light text-primary">
                        {profile.stack.map((t, i) => (
                          <span key={t} className="whitespace-nowrap">
                            {i > 0 ? '· ' : ''}
                            {t}
                          </span>
                        ))}
                      </span>
                      {profile.cv ? (
                        <a
                          href={profile.cv}
                          download
                          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3 text-primary-foreground hover:bg-primary/85 hover:no-underline sm:ml-auto"
                        >
                          ⤓ {ui.cv}
                        </a>
                      ) : SHOW_TODO ? (
                        <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3 text-primary-foreground hover:bg-primary/85 hover:no-underline sm:ml-auto">
                          ⤓ {ui.cv} <Todo>file</Todo>
                        </span>
                      ) : null}
                    </div>
                    <ContactStrip links={profile.links} />
                    <Highlights profile={profile} />
                    <div className="mt-1.5 text-base leading-[1.6] text-[#a3a8b0] md:columns-2 md:gap-x-8 md:leading-[1.65] [&>p]:mb-4 [&>p]:break-inside-avoid">
                      {profile.bio.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                    <ul className="flex flex-col gap-1 font-mono text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:text-[13px]">
                      {profile.languages.map((l) => (
                        <li
                          key={l.name}
                          className="sm:not-last:after:mx-2 sm:not-last:after:content-['·']"
                        >
                          {l.name}: {l.level}
                        </li>
                      ))}
                    </ul>
                  </section>

                  {showWork ? <WorkWithMe profile={profile} /> : null}

                  <section
                    id="projects"
                    className="flex scroll-mt-16 flex-col gap-4 border-t border-white/[0.08] pt-12"
                    aria-labelledby="projects-heading"
                  >
                    <h2
                      id="projects-heading"
                      className="font-mono text-sm font-normal text-muted-foreground"
                    >
                      <span className="sr-only">{ui.projects}</span>
                      <span aria-hidden>$ {commandFor(filter)}</span>
                    </h2>
                    <p className="text-sm leading-normal text-[#a3a8b0]">
                      {ui.projectsIntro}
                    </p>
                    <div role="group" aria-label={ui.filter} className="flex flex-wrap gap-2">
                      {filters.map((k) => (
                        <button
                          key={k}
                          type="button"
                          aria-pressed={k === filter}
                          onClick={() => setFilter(k)}
                          className={`min-h-11 cursor-pointer rounded-full border px-4 font-mono text-[13px] ${
                            k === filter
                              ? 'border-primary/50 bg-muted text-foreground'
                              : 'border-white/12 bg-transparent text-[#a3a8b0] hover:text-foreground'
                          }`}
                        >
                          {k === 'all' ? ui.all : ui.status[k]}{' '}
                          <span className="opacity-75">{counts[k]}</span>
                        </button>
                      ))}
                    </div>
                    <div className="overflow-hidden rounded-xl border border-white/10">
                      {rows.map((p) => (
                        <ProjectRow key={p.id} project={p} locale={locale} />
                      ))}
                    </div>
                  </section>

                  <ContactSection links={profile.links} />
                </>
              )}
            </main>
          </div>

          <footer className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-primary px-4 font-mono text-xs text-primary-foreground sm:gap-x-6 sm:px-5">
            <span className="py-2">⎇ main</span>
            {counts.live ? <span>✓ {ui.liveCount(counts.live)}</span> : null}
            {counts.building ? (
              <span>● {ui.buildingCount(counts.building)}</span>
            ) : null}
            {counts.archived ? (
              <span>{ui.archivedCount(counts.archived)}</span>
            ) : null}
            <a
              href={pathFor(locale, 'support')}
              className="inline-flex min-h-11 items-center text-primary-foreground underline sm:ml-auto"
            >
              ♥ {ui.supportNav}
            </a>
            <a
              href={pathFor(locale, 'privacy')}
              className="inline-flex min-h-11 items-center text-primary-foreground underline"
            >
              {ui.privacyNav}
            </a>
            <span className="hidden sm:inline">© {new Date().getFullYear()} Kreanto</span>
          </footer>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 font-mono text-xs text-muted-foreground">
          <p>
            {ui.madeBy} <a href={pathFor(locale)}>{ui.kreantoProject}</a>
          </p>
          <p className="flex flex-wrap gap-x-4">
            <span className="inline-flex items-center">© {new Date().getFullYear()} Kreanto</span>
          </p>
        </div>
      </div>
    </UiContext.Provider>
  )
}

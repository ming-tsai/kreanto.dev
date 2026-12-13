import { Fragment } from 'react'
import { ContactSection, ContactStrip } from '@/components/contact'
import { SHOW_TODO, Todo } from '@/components/todo'
import { pathFor, useUi, type Locale } from '@/i18n'
import { cases } from '@/lib/case'
import { projectsByLocale } from '@/lib/projects'
import type { Profile } from '@/types'

const section = 'flex flex-col gap-3.5 border-t border-white/[0.08] pt-7'
const heading = 'font-mono text-sm font-normal text-muted-foreground'

const SITE = 'mealcanza.do'

/** Turns the app's address inside a text into a link. */
function withLink(text: string) {
  return text.split(SITE).flatMap((part, i, all) =>
    i < all.length - 1
      ? [
          part,
          <a key={i} href={`https://${SITE}`} target="_blank" rel="noopener noreferrer">
            {SITE}
          </a>,
        ]
      : [part],
  )
}

function Arrow() {
  return (
    <div
      aria-hidden
      className="flex-none self-center font-mono text-[22px] text-primary"
    >
      <span className="lg:hidden">↓</span>
      <span className="hidden lg:inline">→</span>
    </div>
  )
}

function Node({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[10px] border border-white/14 bg-background p-4">
      <span className="font-mono text-xs text-muted-foreground">{n}</span>
      <strong className="text-base font-semibold">{title}</strong>
      <span className="text-[13px] leading-normal text-[#a3a8b0]">{text}</span>
    </div>
  )
}

/** Longer technical story of Me Alcanza. Sections without text stay hidden until they have it. */
export function CaseStudy({
  locale,
  links,
}: {
  locale: Locale
  links: Profile['links']
}) {
  const ui = useUi()
  const t = ui.caseStudy
  const c = cases[locale]
  const project = projectsByLocale[locale].find((p) => p.id === 'me-alcanza')
  const stack = project?.stack ?? []

  const badge = 'rounded-lg border border-white/14 px-3 py-[5px]'
  return (
    <>
      <header className="flex flex-col gap-[18px]">
        <a
          href={`${pathFor(locale)}#projects`}
          className="inline-flex min-h-11 items-center self-start font-mono text-[13px]"
        >
          ← {t.back}
        </a>
        <p className="font-mono text-[13px] text-muted-foreground">{t.crumb}</p>
        <h1 className="text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[52px]">
          Me Alcanza
          <br />
          <span className="text-muted-foreground">{t.sub}</span>
        </h1>
        <p className="max-w-[680px] text-[17px] leading-relaxed text-[#a3a8b0]">
          {t.lead}
        </p>
        <ul className="flex flex-wrap gap-2.5 font-mono text-[13px]">
          <li className="inline-flex items-center gap-2 rounded-full border border-white/18 px-3 py-[5px]">
            <span aria-hidden className="size-[7px] rounded-full bg-emerald-400" />
            {t.live}
          </li>
          <li className={badge}>{t.android}</li>
          <li className={badge}>{t.device}</li>
          <li className={badge}>{t.sources}</li>
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://mealcanza.do"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-primary px-[22px] font-mono text-sm font-medium text-primary-foreground hover:no-underline hover:brightness-110"
          >
            {t.open}
          </a>
          {c.role ? (
            <span className="font-mono text-[13px] text-muted-foreground">
              {t.role}: {c.role}
            </span>
          ) : (
            <Todo>my role and the time it took</Todo>
          )}
        </div>
      </header>

      <ContactStrip links={links} />

      {c.problem || SHOW_TODO ? (
        <section className={section}>
          <h2 className={heading}>## {t.problem}</h2>
          <p className="max-w-[720px] text-base leading-[1.7]">
            {c.problem ?? <Todo>the problem in 2 or 3 sentences</Todo>}
          </p>
        </section>
      ) : null}

      {c.solution || SHOW_TODO ? (
        <section className={section}>
          <h2 className={heading}>## {t.solution}</h2>
          <p className="max-w-[720px] text-base leading-[1.7]">
            {c.solution ?? <Todo>what the app does and how</Todo>}
          </p>
        </section>
      ) : null}

      {stack.length ? (
        <section className={section}>
          <h2 className={heading}>## {t.stack}</h2>
          <ul className="flex flex-wrap gap-2.5 font-mono text-[13px]">
            {stack.map((s) => (
              <li key={s} className="rounded-lg border border-primary/60 px-3 py-1.5 text-primary">
                {s}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {c.architecture?.length || SHOW_TODO ? (
        <section className={section}>
          <h2 className={heading}>## {t.architecture}</h2>
          {c.architecture?.length ? (
            <figure
              role="group"
              aria-label={t.architecture}
              className="m-0 flex flex-col items-stretch gap-3 rounded-xl border border-white/10 bg-card p-5 lg:flex-row"
            >
              {c.architecture.map((n, i) => (
                <Fragment key={n.title}>
                  {i > 0 ? <Arrow /> : null}
                  <Node n={String(i + 1).padStart(2, '0')} title={n.title} text={n.text} />
                </Fragment>
              ))}
            </figure>
          ) : (
            <Todo>the pieces of the system, in order</Todo>
          )}
        </section>
      ) : null}

      {c.decisions?.length || SHOW_TODO ? (
        <section className={section}>
          <h2 className={heading}>## {t.decisions}</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
            {(c.decisions?.length ? c.decisions : Array(3).fill(null)).map((d, i) => (
              <div
                key={i}
                className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-card p-[18px]"
              >
                <span className="font-mono text-xs text-muted-foreground">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {d ? (
                  <>
                    <strong className="text-[15px] font-semibold">{d.what}</strong>
                    <span className="text-sm leading-normal text-[#a3a8b0]">{d.why}</span>
                  </>
                ) : (
                  <>
                    <span className="self-start"><Todo>decision</Todo></span>
                    <span className="self-start"><Todo>why</Todo></span>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {c.result || SHOW_TODO ? (
        <section className={section}>
          <h2 className={heading}>## {t.result}</h2>
          <p className="max-w-[720px] text-base leading-[1.7]">
            {c.result ? withLink(c.result) : <Todo>result with figures (users, time to build, what changed)</Todo>}
          </p>
        </section>
      ) : null}

      <ContactSection links={links} />
    </>
  )
}

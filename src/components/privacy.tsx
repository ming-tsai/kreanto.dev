import { pathFor, useUi, type Locale } from '@/i18n'

const section = 'flex flex-col gap-2.5 border-t border-white/[0.08] pt-6'
/** Turns [text](url) in a paragraph into links. */
function withLinks(text: string) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (!m) return part
    const external = m[2].startsWith('http')
    return (
      <a
        key={i}
        href={m[2]}
        className="underline underline-offset-2"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {m[1]}
      </a>
    )
  })
}

const heading = 'font-mono text-sm font-normal text-muted-foreground'

export function Privacy({ locale }: { locale: Locale }) {
  const t = useUi().privacy
  return (
    <article className="flex max-w-[720px] flex-col gap-7">
      <div className="flex flex-col gap-3">
        <a href={pathFor(locale)} className="font-mono text-xs text-muted-foreground hover:underline">
          {t.back}
        </a>
        <h1 className="text-[32px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[44px]">
          {t.title}
        </h1>
        <p className="text-base text-muted-foreground">{t.lead}</p>
        <p className="font-mono text-xs text-muted-foreground">{t.updated}</p>
      </div>
      {t.sections.map((s) => (
        <section key={s.title} className={section}>
          <h2 className={heading}>{s.title}</h2>
          {s.body.map((p) => (
            <p key={p} className="leading-relaxed">
              {withLinks(p)}
            </p>
          ))}
        </section>
      ))}
    </article>
  )
}

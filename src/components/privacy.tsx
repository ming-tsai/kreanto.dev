import { pathFor, useUi, type Locale } from '@/i18n'

const section = 'flex flex-col gap-2.5 border-t border-white/[0.08] pt-6'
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
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  )
}

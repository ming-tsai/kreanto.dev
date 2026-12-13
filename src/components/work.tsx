import { HAS_FORM } from '@/components/contact'
import { SHOW_TODO, Todo } from '@/components/todo'
import { useUi } from '@/i18n'
import type { Profile } from '@/types'

const card = 'flex flex-col gap-3 rounded-xl border border-white/10 bg-card p-5'

export function hasWork(profile: Profile) {
  return SHOW_TODO || Boolean(profile.work?.take.length)
}

/** Three cards with real numbers; a card without its number is hidden until it exists. */
export function Highlights({ profile }: { profile: Profile }) {
  const ui = useUi()
  const items = profile.highlights.filter((h) => h.value || SHOW_TODO)
  if (!items.length) return null
  return (
    <div className="mt-1.5 flex flex-col gap-3">
      <p className="font-mono text-xs tracking-widest text-muted-foreground">
        {ui.highlights}
      </p>
      <ul className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {items.map((h) => (
          <li key={h.label} className={`${card} gap-2 p-[18px]`}>
            {h.value ? (
              <span className="text-[28px] leading-[1.1] break-words xl:text-[34px] font-semibold tracking-[-0.02em] text-primary">
                {h.value}
              </span>
            ) : (
              <span className="self-start">
                <Todo>figure</Todo>
              </span>
            )}
            <span className="text-sm leading-normal text-[#a3a8b0]">{h.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Items({ items, count, what }: { items?: string[]; count: number; what: string }) {
  const list = items?.length ? items : SHOW_TODO ? Array(count).fill('') : []
  return (
    <ul className="flex flex-col gap-2.5 text-sm leading-normal">
      {list.map((t, i) => (
        <li key={i}>{t || <Todo>{what}</Todo>}</li>
      ))}
    </ul>
  )
}

/** What I take on and how the first contact goes. */
export function WorkWithMe({ profile }: { profile: Profile }) {
  const ui = useUi()
  const w = profile.work
  const steps = w?.steps ?? []
  return (
    <section
      id="work"
      className="flex scroll-mt-16 flex-col gap-[22px] border-t border-white/[0.08] pt-12"
    >
      <p className="font-mono text-[13px] text-muted-foreground">{ui.workComment}</p>
      <h2 className="text-[28px] leading-[1.12] font-semibold tracking-[-0.02em] md:text-4xl">
        {ui.workTitle}
      </h2>
      <p className="max-w-[660px] text-base leading-[1.65] text-[#a3a8b0]">
        {ui.workLead}
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        <div className={card}>
          <h3 className="font-mono text-sm font-medium text-emerald-400">✓ {ui.takeH}</h3>
          <Items items={w?.take} count={3} what="type of project I accept" />
        </div>
        <div className={`${card} border-primary/40`}>
          <h3 className="font-mono text-sm font-medium text-primary">→ {ui.stepH}</h3>
          <ol className="flex list-decimal flex-col gap-2.5 pl-5 text-sm leading-normal">
            <li>{HAS_FORM ? ui.step1 : ui.step1Email}</li>
            {steps.length
              ? steps.map((s) => <li key={s}>{s}</li>)
              : SHOW_TODO
                ? [
                    <li key="a"><Todo>what happens next and how fast I reply</Todo></li>,
                    <li key="b"><Todo>how we start (call, written brief, proposal)</Todo></li>,
                  ]
                : null}
          </ol>
        </div>
      </div>
      <a
        href="#contact"
        className="inline-flex min-h-11 items-center justify-center self-start rounded-[10px] bg-primary px-[22px] font-mono text-sm font-medium text-primary-foreground hover:no-underline hover:brightness-110"
      >
        {ui.writeMe}
      </a>
    </section>
  )
}

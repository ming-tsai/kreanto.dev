import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useUi } from '@/i18n'
import { EMAIL, mailto } from '@/lib/site'
import type { Profile } from '@/types'

/** Set these at build time once the Worker that checks Turnstile and forwards the mail exists. */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
/** The form shows only when it can send; the texts that point to it check this. */
export const HAS_FORM = Boolean(ENDPOINT)
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined

export function MailIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="1.8" y="3.4" width="12.4" height="9.2" rx="1.5" />
      <path d="M2.4 4.6 8 9l5.6-4.4" />
    </svg>
  )
}

const btnFill =
  'inline-flex min-h-11 items-center justify-center rounded-[10px] bg-primary px-5 font-mono text-sm font-medium text-primary-foreground hover:no-underline hover:brightness-110'

const btnSmall =
  'inline-flex min-h-10 w-fit items-center justify-center rounded-lg bg-primary px-4 font-mono text-[13px] font-medium text-primary-foreground hover:no-underline hover:brightness-110'

/** The way to reach me, near the top so every visitor sees it first. */
export function ContactStrip({ links }: Pick<Profile, 'links'>) {
  const ui = useUi()
  return (
    <div className="grid gap-x-8 gap-y-1 border-y border-white/12 py-2.5 sm:grid-cols-[1fr_auto] sm:items-center">
      <p className="text-[15px] leading-normal">
        {ui.contactHint}
        <span className="block font-mono text-[13px] text-muted-foreground">{ui.replyTime}</span>
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <a
          href={mailto()}
          className="inline-flex min-h-11 items-center gap-2 font-mono text-sm text-foreground hover:no-underline"
        >
          <MailIcon className="text-primary" />
          {EMAIL}
        </a>
        <span className="inline-flex gap-4 font-mono text-sm">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center"
            >
              {l.label} ↗
            </a>
          ))}
        </span>
      </div>
      <a
        href="#contact"
        className={`${btnSmall} mt-1 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0`}
      >
        {ui.contactWork}
      </a>
    </div>
  )
}

type FormState = 'empty' | 'sending' | 'sent' | 'error'

const field =
  'min-h-11 w-full rounded-[10px] border border-white/18 bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground read-only:opacity-70'

function ContactForm() {
  const ui = useUi()
  const t = ui.form
  const [state, setState] = useState<FormState>('empty')
  const form = useRef<HTMLFormElement>(null)

  // Turnstile draws its widget into the .cf-turnstile box once its script has loaded.
  useEffect(() => {
    if (!SITE_KEY || document.querySelector('script[data-turnstile]')) return
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
    s.async = true
    s.dataset.turnstile = ''
    document.head.appendChild(s)
  }, [])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    const data = new FormData(e.currentTarget)
    setState('sending')
    try {
      const res = await fetch(ENDPOINT ?? '', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          message: data.get('message'),
          token: data.get('cf-turnstile-response'),
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      form.current?.reset()
      setState('sent')
    } catch {
      setState('error')
    }
  }

  if (state === 'sent')
    return (
      <div role="status" className="flex min-h-[300px] flex-col justify-center gap-3.5">
        <h3 className="text-[22px] font-semibold">{t.sentTitle}</h3>
        <p className="text-[15px] leading-relaxed text-[#a3a8b0]">{t.sentBody}</p>
        <button
          type="button"
          onClick={() => setState('empty')}
          className="min-h-11 cursor-pointer self-start rounded-[10px] border border-primary/60 px-[18px] font-mono text-sm text-primary hover:bg-primary hover:text-primary-foreground"
        >
          {t.again}
        </button>
      </div>
    )

  const sending = state === 'sending'
  return (
    <form ref={form} onSubmit={submit} className="flex flex-col gap-3.5">
      {state === 'error' ? (
        <div
          role="alert"
          className="rounded-[10px] border border-red-400 bg-red-400/10 px-3.5 py-3 text-sm leading-normal text-red-200"
        >
          <strong className="text-white">{t.errTitle}</strong> {t.errBody}{' '}
          <a href={mailto()} className="text-white underline">
            {EMAIL}
          </a>
          .
        </div>
      ) : null}
      <label className="flex flex-col gap-1.5 text-sm">
        {t.name}
        <input name="name" required autoComplete="name" placeholder={t.namePh} readOnly={sending} className={field} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        {t.email}
        <input name="email" type="email" required autoComplete="email" placeholder={t.emailPh} readOnly={sending} className={field} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        {t.message}
        <textarea name="message" required rows={4} placeholder={t.messagePh} readOnly={sending} className={`${field} resize-y leading-normal`} />
      </label>
      {SITE_KEY ? (
        <div className="flex flex-col gap-1.5">
          <div className="cf-turnstile min-h-[65px]" data-sitekey={SITE_KEY} />
          <span className="text-xs leading-normal text-muted-foreground">{t.checked}</span>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="submit"
          disabled={sending}
          className={`${btnFill} cursor-pointer gap-2.5 disabled:opacity-60`}
        >
          {sending ? t.sending : state === 'error' ? t.retry : t.send}
        </button>
        <p className="min-w-48 flex-1 text-[13px] leading-normal text-muted-foreground">
          {t.note}
        </p>
      </div>
    </form>
  )
}

/** Contact section at the bottom: the address on the left, the form on the right once it can send. */
export function ContactSection({ links }: Pick<Profile, 'links'>) {
  const ui = useUi()
  // Hidden for now: it only shows once VITE_CONTACT_ENDPOINT points to a working endpoint.
  const withForm = HAS_FORM
  return (
    <section
      id="contact"
      className="flex scroll-mt-16 flex-wrap gap-8 border-t border-white/12 pt-10"
    >
      <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-4">
        <p className="font-mono text-[13px] text-muted-foreground">{ui.contactComment}</p>
        <h2 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[32px]">
          {ui.contactTitle}
        </h2>
        <p className="text-base leading-relaxed text-[#a3a8b0]">{ui.contactLead}</p>
        <a
          href={mailto()}
          className="inline-flex min-h-11 items-center gap-2.5 font-mono text-[15px] break-all text-foreground hover:no-underline"
        >
          <MailIcon className="shrink-0 text-primary" />
          {EMAIL}
        </a>
        <span className="inline-flex gap-5 font-mono text-sm">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center"
            >
              {l.label} ↗
            </a>
          ))}
        </span>
      </div>
      {withForm ? (
        <div className="min-w-0 flex-[1.4_1_340px] rounded-xl bg-card p-[22px]">
          <ContactForm />
        </div>
      ) : null}
    </section>
  )
}

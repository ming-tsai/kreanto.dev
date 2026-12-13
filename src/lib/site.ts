/** Public contact address, an alias that forwards to the real inbox. */
export const EMAIL = 'contact@kreanto.dev'

export const mailto = (subject?: string) =>
  subject ? `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}` : `mailto:${EMAIL}`

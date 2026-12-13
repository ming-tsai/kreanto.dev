import type { ReactNode } from 'react'

/** True while developing. Pending content shows as a marker here and is hidden in the build. */
export const SHOW_TODO = import.meta.env.DEV

/** Marks content that is still missing, so it is visible in the design check but never published. */
export function Todo({ children }: { children: ReactNode }) {
  if (!SHOW_TODO) return null
  return (
    <span className="rounded-md border border-dashed border-primary bg-primary/15 px-1.5 py-px font-mono text-[0.92em] text-[#ffd58a]">
      TODO: {children}
    </span>
  )
}

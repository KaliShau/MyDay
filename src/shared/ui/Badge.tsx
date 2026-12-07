import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export const TONES = {
  accent: 'bg-accent-soft text-accent',
  green: 'bg-emerald-soft text-emerald',
  amber: 'bg-amber-soft text-amber',
  neutral: 'bg-surface-muted text-muted',
} as const

type BadgeTone = keyof typeof TONES
type TypeBadge = {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}
export function Badge({ children, tone = 'neutral', className }: TypeBadge) {
  return (
    <span
      className={cn(
        'flex items-center justify-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none',
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

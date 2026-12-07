import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { getInitials } from '@/shared/lib/date'

const TONES = {
  accent: 'bg-accent-soft text-accent',
  green: 'bg-emerald-soft text-emerald',
  amber: 'bg-amber-soft text-amber',
  neutral: 'bg-surface-muted text-muted',
} as const

export type BadgeTone = keyof typeof TONES

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none',
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const sizes = {
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-14 text-lg',
  }

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-violet-500 font-bold text-white shadow-sm',
        sizes[size],
        className
      )}
      aria-hidden
    >
      {getInitials(name)}
    </span>
  )
}

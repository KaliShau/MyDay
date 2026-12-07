import { cn } from '../lib/cn'
import { getInitials } from '../lib/date'

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
} as const

type TypeAvatar = {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Avatar({ name, size = 'md', className }: TypeAvatar) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-violet-500 font-bold text-white shadow-sm',
        SIZES[size],
        className
      )}
      aria-hidden
    >
      {getInitials(name)}
    </span>
  )
}

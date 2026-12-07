import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type TypeEmptyState = {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: TypeEmptyState) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface-muted/50 px-4 py-8 text-center',
        className
      )}
    >
      {icon && <span className='mb-2 text-2xl'>{icon}</span>}
      <p className='text-sm font-semibold text-ink'>{title}</p>
      {description && (
        <p className='mt-1 max-w-xs text-xs leading-relaxed text-muted'>
          {description}
        </p>
      )}
      {action && <div className='mt-3'>{action}</div>}
    </div>
  )
}

import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn(
        'rounded-3xl border border-line bg-surface/90 p-5 shadow-[0_1px_2px_rgba(20,20,35,0.04),0_16px_40px_-28px_rgba(20,20,35,0.25)] backdrop-blur-sm sm:p-6',
        className
      )}
      {...props}
    >
      {children}
    </section>
  )
}

type TypeCardHeader = {
  title: string
  subtitle?: string
  action?: ReactNode
  icon?: ReactNode
}

export function CardHeader({ title, subtitle, action, icon }: TypeCardHeader) {
  return (
    <div className='flex items-start justify-between gap-3'>
      <div className='flex items-start gap-3'>
        {icon && (
          <span className='flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-base text-accent'>
            {icon}
          </span>
        )}
        <div>
          <h2 className='text-base font-bold tracking-tight text-ink'>
            {title}
          </h2>
          {subtitle && <p className='mt-0.5 text-xs text-muted'>{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

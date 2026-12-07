import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/shared/lib/cn'

const CONTROL =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink shadow-xs outline-none transition placeholder:text-muted/60 focus:border-accent focus:ring-4 focus:ring-accent/10 disabled:opacity-60'

type TypeField = {
  label?: string
  hint?: string
  error?: string | null
  children: ReactNode
  className?: string
}
export function Field({ label, hint, error, children, className }: TypeField) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <span className='text-xs font-semibold tracking-wide text-ink/80'>
          {label}
        </span>
      )}
      {children}
      {error ? (
        <span className='text-xs text-danger'>{error}</span>
      ) : hint ? (
        <span className='text-xs text-muted'>{hint}</span>
      ) : null}
    </label>
  )
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(CONTROL, className)} {...props} />
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(CONTROL, 'resize-y', className)} {...props} />
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(CONTROL, className)} {...props} />
}

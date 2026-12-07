import { cn } from '@/shared/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'block animate-pulse rounded-xl bg-surface-muted',
        className
      )}
    />
  )
}

export function TileSkeleton() {
  return (
    <div className='rounded-3xl border border-line bg-surface p-6'>
      <Skeleton className='h-5 w-32' />
      <Skeleton className='mt-2 h-3 w-48' />
      <div className='mt-6 space-y-3'>
        <Skeleton className='h-12 w-full' />
        <Skeleton className='h-12 w-full' />
        <Skeleton className='h-12 w-full' />
      </div>
    </div>
  )
}

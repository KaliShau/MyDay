import Link from 'next/link'
import { addDays, formatDateLong, formatMonth } from '@/shared/lib/date'

function Arrow({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox='0 0 16 16' fill='none' className='size-4' aria-hidden>
      <path
        d={direction === 'left' ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'}
        stroke='currentColor'
        strokeWidth='1.6'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  )
}

export function DayNavigation({
  date,
  isToday,
}: {
  date: string
  isToday: boolean
}) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-3'>
      <div>
        <p className='text-[11px] font-semibold uppercase tracking-[0.18em] text-muted'>
          {formatMonth(date)}
        </p>
        <h2 className='mt-0.5 text-lg font-bold tracking-tight text-ink'>
          {formatDateLong(date)}
        </h2>
      </div>

      <div className='flex items-center gap-1.5'>
        <Link
          href={`/?date=${addDays(date, -1)}`}
          aria-label='Предыдущий день'
          className='flex size-9 items-center justify-center rounded-xl border border-line bg-surface text-muted transition hover:border-accent/40 hover:text-ink'
        >
          <Arrow direction='left' />
        </Link>

        <Link
          href='/'
          className='flex h-9 items-center rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink transition hover:border-accent/40 hover:bg-accent-soft/60'
        >
          {isToday ? 'Сегодня' : 'К сегодняшнему дню'}
        </Link>

        <Link
          href={`/?date=${addDays(date, 1)}`}
          aria-label='Следующий день'
          className='flex size-9 items-center justify-center rounded-xl border border-line bg-surface text-muted transition hover:border-accent/40 hover:text-ink'
        >
          <Arrow direction='right' />
        </Link>
      </div>
    </div>
  )
}

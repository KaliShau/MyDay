import type { DayView } from '@/entities/calendar'
import type { UserProfile } from '@/entities/user'
import { Badge, Card } from '@/shared/ui'
import {
  formatDateLong,
  getGreeting,
  getWeekdayName,
} from '@/shared/lib/date'

function ProgressRing({ value }: { value: number }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(value, 100) / 100) * circumference

  return (
    <div className='relative size-28 shrink-0'>
      <svg viewBox='0 0 100 100' className='size-28 -rotate-90'>
        <circle
          cx='50'
          cy='50'
          r={radius}
          fill='none'
          stroke='currentColor'
          strokeWidth='9'
          className='text-white/15'
        />
        <circle
          cx='50'
          cy='50'
          r={radius}
          fill='none'
          stroke='currentColor'
          strokeWidth='9'
          strokeLinecap='round'
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className='text-white transition-all duration-700'
        />
      </svg>
      <div className='absolute inset-0 flex flex-col items-center justify-center text-white'>
        <span className='text-2xl font-black leading-none'>
          {Math.round(value)}%
        </span>
        <span className='mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/70'>
          прогресс
        </span>
      </div>
    </div>
  )
}

export function DaySummary({
  user,
  day,
}: {
  user: UserProfile
  day: DayView
}) {
  const { stats } = day
  const greeting = getGreeting()

  return (
    <Card className='relative overflow-hidden border-0 bg-gradient-to-br from-accent via-[#6a5ae0] to-[#9a5ad6] p-0 text-white shadow-[0_24px_60px_-30px_rgba(91,91,214,0.8)]'>
      <div className='pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-white/10 blur-2xl' />
      <div className='pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-fuchsia-400/20 blur-3xl' />

      <div className='relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between'>
        <div>
          <div className='flex flex-wrap items-center gap-2'>
            <Badge className='bg-white/15 text-white'>
              {formatDateLong(day.date)}
            </Badge>
            <Badge className='bg-white/15 text-white'>
              {getWeekdayName(day.date)}
            </Badge>
            {day.isToday && (
              <Badge className='bg-white text-accent'>сегодня</Badge>
            )}
          </div>

          <h1 className='mt-4 text-3xl font-black tracking-tight sm:text-4xl'>
            {greeting}, {user.name.split(' ')[0]}!
          </h1>
          <p className='mt-2 max-w-xl text-sm leading-relaxed text-white/75'>
            Собрали ваш день в одном месте: привычки, встречи и профиль.
            Отмечайте выполненное — прогресс сохранится по датам.
          </p>

          <div className='mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/75'>
            <span>
              <span className='text-white'>{day.events.length}</span>{' '}
              {day.events.length === 1 ? 'событие' : 'событий'} в календаре
            </span>
            <span>
              <span className='text-white'>{stats.habitsScheduled}</span>{' '}
              привычек по расписанию
            </span>
            <span>
              {user.zodiac.symbol} {user.zodiac.name} · {user.age} лет
            </span>
          </div>
        </div>

        <div className='flex items-center gap-5 lg:pl-8'>
          <ProgressRing value={stats.completionRate} />
          <div className='text-sm'>
            <p className='text-2xl font-black'>
              {stats.habitsCompleted}
              <span className='text-white/60'>/{stats.habitsScheduled}</span>
            </p>
            <p className='mt-1 text-xs text-white/70'>выполнено сегодня</p>
            <div className='mt-3 h-1.5 w-32 overflow-hidden rounded-full bg-white/15'>
              <div
                className='h-full rounded-full bg-white'
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

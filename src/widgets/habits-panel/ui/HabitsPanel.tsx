import type { DayHabit } from '@/entities/habit'
import { CreateHabitForm } from '@/features/create-habit'
import { CheckinToggle } from '@/features/toggle-habit-checkin'
import { Badge, Card, CardHeader, EmptyState } from '@/shared/ui'
import { WEEKDAYS_SHORT_RU } from '@/shared/lib/date'

function scheduleLabel(days: number[]): string {
  if (days.length === 7) return 'каждый день'
  return days.map(day => WEEKDAYS_SHORT_RU[day]).join(', ')
}

export function HabitsPanel({
  habits,
  date,
  stats,
}: {
  habits: DayHabit[]
  date: string
  stats: { habitsCompleted: number; habitsScheduled: number }
}) {
  const sorted = [...habits].sort((a, b) => {
    if (a.scheduled !== b.scheduled) return a.scheduled ? -1 : 1
    const aDone = a.checkin?.completed ? 1 : 0
    const bDone = b.checkin?.completed ? 1 : 0
    return aDone - bDone
  })

  return (
    <Card className='h-full'>
      <CardHeader
        title='Привычки'
        subtitle='Отметки сохраняются именно за выбранный день'
        icon='✓'
        action={
          <Badge tone='green'>
            {stats.habitsCompleted}/{stats.habitsScheduled} сегодня
          </Badge>
        }
      />

      <CreateHabitForm className='mt-4' />

      {sorted.length === 0 ? (
        <EmptyState
          className='mt-4'
          icon='🌱'
          title='Пока ни одной привычки'
          description='Добавьте первое маленькое действие — например, 10 минут чтения.'
        />
      ) : (
        <ul className='mt-4 space-y-2'>
          {sorted.map(({ habit, scheduled, checkin }) => (
            <li
              key={habit.id}
              className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition ${
                checkin?.completed
                  ? 'border-emerald/20 bg-emerald-soft/50'
                  : 'border-line bg-surface'
              } ${scheduled ? '' : 'opacity-55'}`}
            >
              <span
                className='flex size-9 shrink-0 items-center justify-center rounded-xl text-base'
                style={{
                  backgroundColor: `${habit.color}1a`,
                  color: habit.color,
                }}
              >
                {habit.icon || habit.title.slice(0, 1).toUpperCase()}
              </span>

              <div className='min-w-0 flex-1'>
                <p
                  className={`truncate text-sm font-semibold ${
                    checkin?.completed
                      ? 'text-muted line-through'
                      : 'text-ink'
                  }`}
                >
                  {habit.title}
                </p>
                <p className='mt-0.5 truncate text-[11px] text-muted'>
                  {scheduleLabel(habit.daysOfWeek)}
                  {!scheduled && ' · не в расписании'}
                </p>
              </div>

              <CheckinToggle
                habitId={habit.id}
                date={date}
                completed={Boolean(checkin?.completed)}
                color={habit.color}
                title={habit.title}
              />
            </li>
          ))}
        </ul>
      )}

      <p className='mt-4 text-[11px] leading-relaxed text-muted'>
        История хранится по датам: вернитесь на прошлый день, чтобы увидеть его
        отметки.
      </p>
    </Card>
  )
}

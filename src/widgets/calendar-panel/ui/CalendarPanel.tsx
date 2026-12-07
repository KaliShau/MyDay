import type { CalendarEvent } from '@/entities/calendar'
import { CreateEventForm } from '@/features/create-calendar-event'
import { DeleteEventButton } from '@/features/delete-calendar-event'
import { Badge, Card, CardHeader, EmptyState } from '@/shared/ui'
import { formatDateShort } from '@/shared/lib/date'

export function CalendarPanel({
  events,
  date,
}: {
  events: CalendarEvent[]
  date: string
}) {
  return (
    <Card className='h-full'>
      <CardHeader
        title='Календарь'
        subtitle='События выбранного дня'
        icon='◷'
        action={<Badge tone='accent'>{events.length}</Badge>}
      />

      <CreateEventForm date={date} className='mt-4' />

      {events.length === 0 ? (
        <EmptyState
          className='mt-4'
          icon='🗓'
          title='День свободен'
          description='Добавьте встречу или оставьте место для отдыха.'
        />
      ) : (
        <ul className='mt-4 space-y-2'>
          {events.map(event => (
            <li
              key={event.id}
              className='group flex items-start gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5'
            >
              <span
                className='mt-1 block h-9 w-1 shrink-0 rounded-full'
                style={{
                  backgroundColor: event.color ?? 'var(--accent)',
                }}
              />

              <div className='min-w-0 flex-1'>
                <div className='flex flex-wrap items-center gap-1.5'>
                  <p className='truncate text-sm font-semibold text-ink'>
                    {event.title}
                  </p>
                  {event.allDay ? (
                    <Badge tone='accent'>весь день</Badge>
                  ) : (
                    <span className='text-[11px] font-medium text-muted'>
                      {event.startTime}
                      {event.endTime ? `–${event.endTime}` : ''}
                    </span>
                  )}
                </div>
                <p className='mt-0.5 truncate text-[11px] text-muted'>
                  {formatDateShort(event.date)}
                  {event.location ? ` · ${event.location}` : ''}
                </p>
              </div>

              <DeleteEventButton eventId={event.id} title={event.title} />
            </li>
          ))}
        </ul>
      )}

      <p className='mt-4 text-[11px] leading-relaxed text-muted'>
        События хранятся по локальной дате. Позже сюда добавим повторения и
        напоминания.
      </p>
    </Card>
  )
}

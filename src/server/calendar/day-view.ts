import { getWeekdayName, todayDateOnly } from '@/shared/lib/date'
import type { DayView } from '@/entities/calendar'
import { parseDateOnly } from '../validation'
import { getUserById } from '../users'
import { listDayHabits } from '../habits'
import { listEvents } from './events'

export function getDayView(userId: string, rawDate: string | null): DayView {
  const user = getUserById(userId)
  const date = rawDate ? parseDateOnly(rawDate) : todayDateOnly()
  const events = listEvents(userId, { from: date, to: date })
  const habits = listDayHabits(userId, date)

  const scheduled = habits.filter(item => item.scheduled)
  const completed = scheduled.filter(item => item.checkin?.completed).length

  return {
    date,
    weekday: getWeekdayName(date),
    isToday: date === todayDateOnly(),
    user: { id: user.id, name: user.name, birthDate: user.birthDate, age: user.age, zodiac: user.zodiac },
    events,
    habits,
    stats: {
      habitsTotal: habits.length,
      habitsScheduled: scheduled.length,
      habitsCompleted: completed,
      completionRate: scheduled.length === 0 ? 0 : Math.round((completed / scheduled.length) * 100),
    },
  }
}

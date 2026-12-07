import type { DayHabit } from '@/entities/habit'
import type { UserProfile } from '@/entities/user'

export interface CalendarEvent {
  id: string
  userId: string
  title: string
  description: string | null
  location: string | null
  date: string
  startTime: string | null
  endTime: string | null
  allDay: boolean
  color: string | null
  createdAt: string
  updatedAt: string
}

export interface DayView {
  date: string
  weekday: string
  isToday: boolean
  user: Pick<UserProfile, 'id' | 'name' | 'birthDate' | 'age' | 'zodiac'>
  events: CalendarEvent[]
  habits: DayHabit[]
  stats: {
    habitsTotal: number
    habitsScheduled: number
    habitsCompleted: number
    completionRate: number
  }
}

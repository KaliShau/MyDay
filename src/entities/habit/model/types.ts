export interface Habit {
  id: string
  userId: string
  title: string
  description: string | null
  color: string
  icon: string | null
  /** Дни недели, в которые привычка запланирована. 0 — воскресенье. */
  daysOfWeek: number[]
  archived: boolean
  createdAt: string
  updatedAt: string
}

export interface HabitCheckin {
  id: string
  habitId: string
  userId: string
  date: string
  completed: boolean
  note: string | null
  createdAt: string
  updatedAt: string
}

export interface DayHabit {
  habit: Habit
  scheduled: boolean
  checkin: HabitCheckin | null
}

import type { Habit } from '@/entities/habit'
import { apiRequest } from '@/shared/api'

export interface CreateHabitPayload {
  title: string
  daysOfWeek: number[]
  color: string
}

export function createHabit(payload: CreateHabitPayload): Promise<Habit> {
  return apiRequest<Habit>('/api/habits', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

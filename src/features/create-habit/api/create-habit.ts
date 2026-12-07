import type { Habit } from '@/entities/habit'
import { apiRequest } from '@/shared/api'
import { HABITS_API } from '@/shared/const/api.const'

export interface CreateHabitPayload {
  title: string
  daysOfWeek: number[]
  color: string
}

export function createHabit(payload: CreateHabitPayload): Promise<Habit> {
  return apiRequest<Habit>(HABITS_API.createHabit(), {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

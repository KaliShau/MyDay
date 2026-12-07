import type { HabitCheckin } from '@/entities/habit'
import { apiRequest } from '@/shared/api'
import { HABITS_API } from '@/shared/const/api.const'

export function setHabitCheckin(
  habitId: string,
  date: string,
  completed: boolean
): Promise<HabitCheckin> {
  return apiRequest<HabitCheckin>(HABITS_API.setHabitCheckin(habitId, date), {
    method: 'PUT',
    body: JSON.stringify({ completed }),
  })
}

export function removeHabitCheckin(
  habitId: string,
  date: string
): Promise<void> {
  return apiRequest<void>(HABITS_API.deleteHabitCheckin(habitId, date), {
    method: 'DELETE',
  })
}

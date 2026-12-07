import type { HabitCheckin } from '@/entities/habit'
import { apiRequest } from '@/shared/api'

export function setHabitCheckin(
  habitId: string,
  date: string,
  completed: boolean
): Promise<HabitCheckin> {
  return apiRequest<HabitCheckin>(`/api/habits/${habitId}/checkins/${date}`, {
    method: 'PUT',
    body: JSON.stringify({ completed }),
  })
}

export function removeHabitCheckin(
  habitId: string,
  date: string
): Promise<void> {
  return apiRequest<void>(`/api/habits/${habitId}/checkins/${date}`, {
    method: 'DELETE',
  })
}

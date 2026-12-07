import { apiRequest } from '@/shared/api'

export function deleteCalendarEvent(eventId: string): Promise<void> {
  return apiRequest<void>(`/api/calendar/events/${eventId}`, {
    method: 'DELETE',
  })
}

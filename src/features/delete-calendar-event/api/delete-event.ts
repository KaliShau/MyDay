import { apiRequest } from '@/shared/api'
import { CALENDAR_API } from '@/shared/const/api.const'

export function deleteCalendarEvent(eventId: string): Promise<void> {
  return apiRequest<void>(CALENDAR_API.deleteEvent(eventId), {
    method: 'DELETE',
  })
}

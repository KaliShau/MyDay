import type { CalendarEvent } from '@/entities/calendar'
import { apiRequest } from '@/shared/api'

export interface CreateEventPayload {
  title: string
  date: string
  startTime?: string | null
  endTime?: string | null
  allDay?: boolean
  location?: string | null
}

export function createCalendarEvent(
  payload: CreateEventPayload
): Promise<CalendarEvent> {
  return apiRequest<CalendarEvent>('/api/calendar/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

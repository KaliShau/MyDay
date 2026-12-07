import type { CalendarEvent } from '@/entities/calendar'
import { apiRequest } from '@/shared/api'
import { CALENDAR_API } from '@/shared/const/api.const'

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
  return apiRequest<CalendarEvent>(CALENDAR_API.createCalendar(), {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

import { getWeekdayName, todayDateOnly } from '@/shared/lib/date'
import type { CalendarEvent, DayView } from '@/entities/calendar'
import { getDb } from './db'
import { listDayHabits } from './habits'
import { ApiError } from './http'
import { getUserById } from './users'
import {
  optionalString,
  parseBoolean,
  parseColor,
  parseDateOnly,
  parseRange,
  parseString,
  parseTime,
} from './validation'

interface EventRow {
  id: string
  user_id: string
  title: string
  description: string | null
  location: string | null
  date: string
  start_time: string | null
  end_time: string | null
  all_day: number
  color: string | null
  created_at: string
  updated_at: string
}

function toEvent(row: EventRow): CalendarEvent {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    location: row.location,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    allDay: row.all_day === 1,
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function getEventById(id: string): CalendarEvent {
  const row = getDb()
    .prepare('SELECT * FROM calendar_events WHERE id = ?')
    .get(id) as unknown as EventRow | undefined

  if (!row) {
    throw ApiError.notFound('Событие календаря не найдено', { eventId: id })
  }
  return toEvent(row)
}

export interface EventTimes {
  startTime: string | null
  endTime: string | null
  allDay: boolean
}

/**
 * Проверяет согласованность времени события:
 * событие «на весь день» не хранит время, у временного события обязателен старт.
 */
export function normalizeEventTimes(
  startTime: string | null,
  endTime: string | null,
  allDay: boolean
): EventTimes {
  if (allDay) {
    return { startTime: null, endTime: null, allDay: true }
  }

  if (!startTime) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Для события не на весь день укажите startTime в формате HH:MM',
      { field: 'startTime' }
    )
  }

  if (endTime && endTime <= startTime) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Время окончания должно быть позже времени начала',
      { field: 'endTime' }
    )
  }

  return { startTime, endTime, allDay: false }
}

export function listEvents(
  userId: string,
  options: { from?: string | null; to?: string | null } = {}
): CalendarEvent[] {
  getUserById(userId)
  const range = parseRange(options.from ?? null, options.to ?? null)

  const conditions = ['user_id = ?']
  const params: string[] = [userId]

  if (range.from) {
    conditions.push('date >= ?')
    params.push(range.from)
  }
  if (range.to) {
    conditions.push('date <= ?')
    params.push(range.to)
  }

  const rows = getDb()
    .prepare(
      `SELECT * FROM calendar_events
       WHERE ${conditions.join(' AND ')}
       ORDER BY date ASC, all_day DESC, start_time ASC, created_at ASC
       LIMIT 500`
    )
    .all(...params) as unknown as EventRow[]

  return rows.map(toEvent)
}

export interface CreateEventInput {
  title: unknown
  date: unknown
  description?: unknown
  location?: unknown
  startTime?: unknown
  endTime?: unknown
  allDay?: unknown
  color?: unknown
}

export function createEvent(
  userId: string,
  input: CreateEventInput
): CalendarEvent {
  getUserById(userId)

  const date = parseDateOnly(input.date)
  const startTime = parseTime(input.startTime, 'startTime')
  const endTime = parseTime(input.endTime, 'endTime')
  const allDay =
    input.allDay === undefined
      ? startTime === null
      : parseBoolean(input.allDay, 'allDay')

  if (endTime && !startTime) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Нельзя указать endTime без startTime',
      { field: 'endTime' }
    )
  }

  const times = normalizeEventTimes(startTime, endTime, allDay)
  const now = new Date().toISOString()
  const event = {
    id: crypto.randomUUID(),
    userId,
    title: parseString(input.title, 'title', { min: 1, max: 120 }),
    description: optionalString(input.description, 'description', {
      max: 2000,
    }),
    location: optionalString(input.location, 'location', { max: 200 }),
    date,
    ...times,
    color:
      input.color === undefined || input.color === null
        ? null
        : parseColor(input.color),
  }

  getDb()
    .prepare(
      `INSERT INTO calendar_events
        (id, user_id, title, description, location, date, start_time, end_time,
         all_day, color, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      event.id,
      userId,
      event.title,
      event.description,
      event.location,
      event.date,
      event.startTime,
      event.endTime,
      event.allDay ? 1 : 0,
      event.color,
      now,
      now
    )

  return getEventById(event.id)
}

export interface UpdateEventInput {
  title?: unknown
  date?: unknown
  description?: unknown
  location?: unknown
  startTime?: unknown
  endTime?: unknown
  allDay?: unknown
  color?: unknown
}

export function updateEvent(
  id: string,
  input: UpdateEventInput
): CalendarEvent {
  const current = getEventById(id)
  const has = (key: keyof UpdateEventInput) =>
    Object.prototype.hasOwnProperty.call(input, key)

  const recognizedFields: Array<keyof UpdateEventInput> = [
    'title',
    'date',
    'description',
    'location',
    'startTime',
    'endTime',
    'allDay',
    'color',
  ]

  if (!recognizedFields.some(field => has(field))) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Передайте хотя бы одно поле для обновления'
    )
  }

  const startTime = has('startTime')
    ? parseTime(input.startTime, 'startTime')
    : current.startTime
  const endTime = has('endTime')
    ? parseTime(input.endTime, 'endTime')
    : current.endTime
  let allDay = has('allDay')
    ? parseBoolean(input.allDay, 'allDay')
    : current.allDay

  // Если время передали без флага allDay, событие становится временным.
  if (!has('allDay') && startTime) allDay = false

  if (endTime && !startTime) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Нельзя указать endTime без startTime',
      { field: 'endTime' }
    )
  }

  const times = normalizeEventTimes(startTime, endTime, allDay)
  const next = {
    title: has('title')
      ? parseString(input.title, 'title', { min: 1, max: 120 })
      : current.title,
    date: has('date') ? parseDateOnly(input.date) : current.date,
    description: has('description')
      ? optionalString(input.description, 'description', { max: 2000 })
      : current.description,
    location: has('location')
      ? optionalString(input.location, 'location', { max: 200 })
      : current.location,
    color: has('color')
      ? input.color === null
        ? null
        : parseColor(input.color)
      : current.color,
    ...times,
  }

  getDb()
    .prepare(
      `UPDATE calendar_events
       SET title = ?, description = ?, location = ?, date = ?,
           start_time = ?, end_time = ?, all_day = ?, color = ?, updated_at = ?
       WHERE id = ?`
    )
    .run(
      next.title,
      next.description,
      next.location,
      next.date,
      next.startTime,
      next.endTime,
      next.allDay ? 1 : 0,
      next.color,
      new Date().toISOString(),
      id
    )

  return getEventById(id)
}

export function deleteEvent(id: string): void {
  getEventById(id)
  getDb().prepare('DELETE FROM calendar_events WHERE id = ?').run(id)
}

export function getDayView(userId: string, rawDate: string | null): DayView {
  const user = getUserById(userId)
  const date = rawDate ? parseDateOnly(rawDate) : todayDateOnly()
  const events = listEvents(userId, { from: date, to: date })
  const habits = listDayHabits(userId, date)

  const scheduled = habits.filter(item => item.scheduled)
  const completed = scheduled.filter(item => item.checkin?.completed).length

  return {
    date,
    weekday: getWeekdayName(date),
    isToday: date === todayDateOnly(),
    user: {
      id: user.id,
      name: user.name,
      birthDate: user.birthDate,
      age: user.age,
      zodiac: user.zodiac,
    },
    events,
    habits,
    stats: {
      habitsTotal: habits.length,
      habitsScheduled: scheduled.length,
      habitsCompleted: completed,
      completionRate:
        scheduled.length === 0
          ? 0
          : Math.round((completed / scheduled.length) * 100),
    },
  }
}

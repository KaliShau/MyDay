import { getWeekdayIndex } from '@/shared/lib/date'
import type { DayHabit, Habit, HabitCheckin } from '@/entities/habit'
import { getDb } from './db'
import { ApiError } from './http'
import { getUserById } from './users'
import {
  parseBoolean,
  parseColor,
  parseDateOnly,
  parseDaysOfWeek,
  parseLimit,
  optionalString,
  parseRange,
  parseString,
} from './validation'

const DEFAULT_COLOR = '#6366f1'
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

interface HabitRow {
  id: string
  user_id: string
  title: string
  description: string | null
  color: string
  icon: string | null
  days_of_week: string
  archived_at: string | null
  created_at: string
  updated_at: string
}

interface CheckinRow {
  id: string
  habit_id: string
  user_id: string
  date: string
  completed: number
  note: string | null
  created_at: string
  updated_at: string
}

interface DayHabitRow extends HabitRow {
  checkin_id: string | null
  checkin_completed: number | null
  checkin_note: string | null
  checkin_created_at: string | null
  checkin_updated_at: string | null
}

function parseDaysJson(value: string): number[] {
  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed)) return ALL_DAYS
    return parsed.filter(
      (day): day is number =>
        Number.isInteger(day) && day >= 0 && day <= 6
    )
  } catch {
    return ALL_DAYS
  }
}

function toHabit(row: HabitRow): Habit {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    color: row.color,
    icon: row.icon,
    daysOfWeek: parseDaysJson(row.days_of_week),
    archived: row.archived_at !== null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toCheckin(row: CheckinRow): HabitCheckin {
  return {
    id: row.id,
    habitId: row.habit_id,
    userId: row.user_id,
    date: row.date,
    completed: row.completed === 1,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function getHabitById(id: string): Habit {
  const row = getDb()
    .prepare('SELECT * FROM habits WHERE id = ?')
    .get(id) as unknown as HabitRow | undefined

  if (!row) throw ApiError.notFound('Привычка не найдена', { habitId: id })
  return toHabit(row)
}

export function listHabits(
  userId: string,
  options: { includeArchived?: boolean } = {}
): Habit[] {
  getUserById(userId)

  const sql = options.includeArchived
    ? 'SELECT * FROM habits WHERE user_id = ? ORDER BY archived_at IS NOT NULL, created_at ASC'
    : 'SELECT * FROM habits WHERE user_id = ? AND archived_at IS NULL ORDER BY created_at ASC'

  const rows = getDb().prepare(sql).all(userId) as unknown as HabitRow[]
  return rows.map(toHabit)
}

export interface CreateHabitInput {
  title: unknown
  description?: unknown
  color?: unknown
  icon?: unknown
  daysOfWeek?: unknown
}

export function createHabit(userId: string, input: CreateHabitInput): Habit {
  getUserById(userId)
  const db = getDb()
  const now = new Date().toISOString()

  const habit = {
    id: crypto.randomUUID(),
    userId,
    title: parseString(input.title, 'title', { min: 1, max: 100 }),
    description: optionalString(input.description, 'description', {
      max: 1000,
    }),
    color:
      input.color === undefined || input.color === null
        ? DEFAULT_COLOR
        : parseColor(input.color),
    icon: optionalString(input.icon, 'icon', { max: 32 }),
    daysOfWeek:
      input.daysOfWeek === undefined
        ? ALL_DAYS
        : parseDaysOfWeek(input.daysOfWeek),
  }

  db.prepare(
    `INSERT INTO habits
      (id, user_id, title, description, color, icon, days_of_week, archived_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
  ).run(
    habit.id,
    userId,
    habit.title,
    habit.description,
    habit.color,
    habit.icon,
    JSON.stringify(habit.daysOfWeek),
    now,
    now
  )

  return getHabitById(habit.id)
}

export interface UpdateHabitInput {
  title?: unknown
  description?: unknown
  color?: unknown
  icon?: unknown
  daysOfWeek?: unknown
  archived?: unknown
}

export function updateHabit(id: string, input: UpdateHabitInput): Habit {
  const current = getHabitById(id)
  const has = (key: keyof UpdateHabitInput) =>
    Object.prototype.hasOwnProperty.call(input, key)

  const recognizedFields: Array<keyof UpdateHabitInput> = [
    'title',
    'description',
    'color',
    'icon',
    'daysOfWeek',
    'archived',
  ]

  if (!recognizedFields.some(field => has(field))) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Передайте хотя бы одно поле для обновления'
    )
  }

  const next = {
    title: has('title')
      ? parseString(input.title, 'title', { min: 1, max: 100 })
      : current.title,
    description: has('description')
      ? optionalString(input.description, 'description', { max: 1000 })
      : current.description,
    color: has('color')
      ? parseColor(input.color)
      : current.color,
    icon: has('icon')
      ? optionalString(input.icon, 'icon', { max: 32 })
      : current.icon,
    daysOfWeek: has('daysOfWeek')
      ? parseDaysOfWeek(input.daysOfWeek)
      : current.daysOfWeek,
    archived: has('archived')
      ? parseBoolean(input.archived, 'archived')
      : current.archived,
  }

  const now = new Date().toISOString()
  const archivedRow = getDb()
    .prepare('SELECT archived_at FROM habits WHERE id = ?')
    .get(id) as unknown as { archived_at: string | null } | undefined

  const archivedAt = next.archived
    ? current.archived
      ? (archivedRow?.archived_at ?? now)
      : now
    : null

  getDb()
    .prepare(
      `UPDATE habits
       SET title = ?, description = ?, color = ?, icon = ?,
           days_of_week = ?, archived_at = ?, updated_at = ?
       WHERE id = ?`
    )
    .run(
      next.title,
      next.description,
      next.color,
      next.icon,
      JSON.stringify(next.daysOfWeek),
      archivedAt,
      now,
      id
    )

  return getHabitById(id)
}

export function deleteHabit(id: string): void {
  getHabitById(id)
  getDb().prepare('DELETE FROM habits WHERE id = ?').run(id)
}

export function isHabitScheduled(habit: Habit, date: string): boolean {
  return habit.daysOfWeek.includes(getWeekdayIndex(date))
}

export function listDayHabits(userId: string, date: string): DayHabit[] {
  const rows = getDb()
    .prepare(
      `SELECT
         h.*,
         c.id AS checkin_id,
         c.completed AS checkin_completed,
         c.note AS checkin_note,
         c.created_at AS checkin_created_at,
         c.updated_at AS checkin_updated_at
       FROM habits h
       LEFT JOIN habit_checkins c
         ON c.habit_id = h.id AND c.date = ?
       WHERE h.user_id = ? AND h.archived_at IS NULL
       ORDER BY h.created_at ASC`
    )
    .all(date, userId) as unknown as DayHabitRow[]

  return rows.map(row => {
    const habit = toHabit(row)
    return {
      habit,
      scheduled: isHabitScheduled(habit, date),
      checkin: row.checkin_id
        ? {
            id: row.checkin_id,
            habitId: habit.id,
            userId,
            date,
            completed: row.checkin_completed === 1,
            note: row.checkin_note,
            createdAt: row.checkin_created_at ?? '',
            updatedAt: row.checkin_updated_at ?? '',
          }
        : null,
    }
  })
}

export interface UpsertCheckinInput {
  completed?: unknown
  note?: unknown
}

export function upsertCheckin(
  habitId: string,
  date: string,
  input: UpsertCheckinInput
): HabitCheckin {
  const habit = getHabitById(habitId)
  const parsedDate = parseDateOnly(date)
  const completed =
    input.completed === undefined ? true : parseBoolean(input.completed, 'completed')
  const note = optionalString(input.note, 'note', { max: 500 })
  const now = new Date().toISOString()

  getDb()
    .prepare(
      `INSERT INTO habit_checkins
        (id, habit_id, user_id, date, completed, note, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(habit_id, date) DO UPDATE SET
         completed = excluded.completed,
         note = excluded.note,
         updated_at = excluded.updated_at`
    )
    .run(
      crypto.randomUUID(),
      habit.id,
      habit.userId,
      parsedDate,
      completed ? 1 : 0,
      note,
      now,
      now
    )

  const row = getDb()
    .prepare('SELECT * FROM habit_checkins WHERE habit_id = ? AND date = ?')
    .get(habitId, parsedDate) as unknown as CheckinRow

  return toCheckin(row)
}

export function deleteCheckin(habitId: string, date: string): void {
  getHabitById(habitId)
  const parsedDate = parseDateOnly(date)
  const result = getDb()
    .prepare('DELETE FROM habit_checkins WHERE habit_id = ? AND date = ?')
    .run(habitId, parsedDate)

  if (result.changes === 0) {
    throw ApiError.notFound('Отметка за эту дату не найдена', {
      habitId,
      date: parsedDate,
    })
  }
}

export function listCheckins(
  habitId: string,
  options: { from?: string | null; to?: string | null; limit?: string | null }
): HabitCheckin[] {
  getHabitById(habitId)
  const range = parseRange(options.from ?? null, options.to ?? null)
  const limit = parseLimit(options.limit ?? null)

  const conditions = ['habit_id = ?']
  const params: Array<string | number> = [habitId]

  if (range.from) {
    conditions.push('date >= ?')
    params.push(range.from)
  }
  if (range.to) {
    conditions.push('date <= ?')
    params.push(range.to)
  }
  params.push(limit)

  const rows = getDb()
    .prepare(
      `SELECT * FROM habit_checkins
       WHERE ${conditions.join(' AND ')}
       ORDER BY date DESC
       LIMIT ?`
    )
    .all(...params) as unknown as CheckinRow[]

  return rows.map(toCheckin)
}

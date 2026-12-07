import { getWeekdayIndex } from '@/shared/lib/date'
import type { Habit } from '@/entities/habit'
import { getDb } from '../db'
import { ApiError } from '../http'
import { getUserById } from '../users'
import { optionalString, parseBoolean, parseColor, parseDaysOfWeek, parseString } from '../validation'

export const DEFAULT_COLOR = '#6366f1'
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

export interface HabitRow {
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

export function parseDaysJson(value: string): number[] {
  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed)) return ALL_DAYS
    return parsed.filter((day): day is number => Number.isInteger(day) && day >= 0 && day <= 6)
  } catch {
    return ALL_DAYS
  }
}

export function toHabit(row: HabitRow): Habit {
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

export function getHabitById(id: string): Habit {
  const row = getDb().prepare('SELECT * FROM habits WHERE id = ?').get(id) as unknown as HabitRow | undefined
  if (!row) throw ApiError.notFound('Привычка не найдена', { habitId: id })
  return toHabit(row)
}

export function listHabits(userId: string, options: { includeArchived?: boolean } = {}): Habit[] {
  getUserById(userId)
  const sql = options.includeArchived
    ? 'SELECT * FROM habits WHERE user_id = ? ORDER BY archived_at IS NOT NULL, created_at ASC'
    : 'SELECT * FROM habits WHERE user_id = ? AND archived_at IS NULL ORDER BY created_at ASC'
  return (getDb().prepare(sql).all(userId) as unknown as HabitRow[]).map(toHabit)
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
  const now = new Date().toISOString()
  const habit = {
    id: crypto.randomUUID(),
    title: parseString(input.title, 'title', { min: 1, max: 100 }),
    description: optionalString(input.description, 'description', { max: 1000 }),
    color: input.color === undefined || input.color === null ? DEFAULT_COLOR : parseColor(input.color),
    icon: optionalString(input.icon, 'icon', { max: 32 }),
    daysOfWeek: input.daysOfWeek === undefined ? ALL_DAYS : parseDaysOfWeek(input.daysOfWeek),
  }

  getDb()
    .prepare(`INSERT INTO habits (id, user_id, title, description, color, icon, days_of_week, archived_at, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`)
    .run(habit.id, userId, habit.title, habit.description, habit.color, habit.icon, JSON.stringify(habit.daysOfWeek), now, now)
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
  const has = (key: keyof UpdateHabitInput) => Object.prototype.hasOwnProperty.call(input, key)
  const recognizedFields: Array<keyof UpdateHabitInput> = ['title', 'description', 'color', 'icon', 'daysOfWeek', 'archived']
  if (!recognizedFields.some(field => has(field))) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Передайте хотя бы одно поле для обновления')
  }

  const next = {
    title: has('title') ? parseString(input.title, 'title', { min: 1, max: 100 }) : current.title,
    description: has('description') ? optionalString(input.description, 'description', { max: 1000 }) : current.description,
    color: has('color') ? parseColor(input.color) : current.color,
    icon: has('icon') ? optionalString(input.icon, 'icon', { max: 32 }) : current.icon,
    daysOfWeek: has('daysOfWeek') ? parseDaysOfWeek(input.daysOfWeek) : current.daysOfWeek,
    archived: has('archived') ? parseBoolean(input.archived, 'archived') : current.archived,
  }

  const now = new Date().toISOString()
  const archivedRow = getDb().prepare('SELECT archived_at FROM habits WHERE id = ?').get(id) as unknown as { archived_at: string | null } | undefined
  const archivedAt = next.archived ? (current.archived ? (archivedRow?.archived_at ?? now) : now) : null

  getDb()
    .prepare(`UPDATE habits SET title = ?, description = ?, color = ?, icon = ?, days_of_week = ?, archived_at = ?, updated_at = ? WHERE id = ?`)
    .run(next.title, next.description, next.color, next.icon, JSON.stringify(next.daysOfWeek), archivedAt, now, id)
  return getHabitById(id)
}

export function deleteHabit(id: string): void {
  getHabitById(id)
  getDb().prepare('DELETE FROM habits WHERE id = ?').run(id)
}

export function isHabitScheduled(habit: Habit, date: string): boolean {
  return habit.daysOfWeek.includes(getWeekdayIndex(date))
}

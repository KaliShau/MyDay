import type { DayHabit, HabitCheckin } from '@/entities/habit'
import { getDb } from '../db'
import { ApiError } from '../http'
import { optionalString, parseBoolean, parseDateOnly, parseLimit, parseRange } from '../validation'
import { getHabitById, isHabitScheduled, toHabit, type HabitRow } from './repo'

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

export function listDayHabits(userId: string, date: string): DayHabit[] {
  const rows = getDb()
    .prepare(
      `SELECT h.*, c.id AS checkin_id, c.completed AS checkin_completed, c.note AS checkin_note,
              c.created_at AS checkin_created_at, c.updated_at AS checkin_updated_at
       FROM habits h
       LEFT JOIN habit_checkins c ON c.habit_id = h.id AND c.date = ?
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

export function upsertCheckin(habitId: string, date: string, input: UpsertCheckinInput): HabitCheckin {
  const habit = getHabitById(habitId)
  const parsedDate = parseDateOnly(date)
  const completed = input.completed === undefined ? true : parseBoolean(input.completed, 'completed')
  const note = optionalString(input.note, 'note', { max: 500 })
  const now = new Date().toISOString()

  getDb()
    .prepare(
      `INSERT INTO habit_checkins (id, habit_id, user_id, date, completed, note, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(habit_id, date) DO UPDATE SET completed = excluded.completed, note = excluded.note, updated_at = excluded.updated_at`
    )
    .run(crypto.randomUUID(), habit.id, habit.userId, parsedDate, completed ? 1 : 0, note, now, now)

  const row = getDb().prepare('SELECT * FROM habit_checkins WHERE habit_id = ? AND date = ?').get(habitId, parsedDate) as unknown as CheckinRow
  return toCheckin(row)
}

export function deleteCheckin(habitId: string, date: string): void {
  getHabitById(habitId)
  const parsedDate = parseDateOnly(date)
  const result = getDb().prepare('DELETE FROM habit_checkins WHERE habit_id = ? AND date = ?').run(habitId, parsedDate)
  if (result.changes === 0) {
    throw ApiError.notFound('Отметка за эту дату не найдена', { habitId, date: parsedDate })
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
  if (range.from) { conditions.push('date >= ?'); params.push(range.from) }
  if (range.to) { conditions.push('date <= ?'); params.push(range.to) }
  params.push(limit)

  const rows = getDb()
    .prepare(`SELECT * FROM habit_checkins WHERE ${conditions.join(' AND ')} ORDER BY date DESC LIMIT ?`)
    .all(...params) as unknown as CheckinRow[]
  return rows.map(toCheckin)
}

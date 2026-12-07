import { calculateAge, getZodiacSign, todayDateOnly } from '@/shared/lib/date'
import type { UserProfile } from '@/entities/user'
import { getDb, isUniqueViolation } from '../db'
import { ApiError } from '../http'
import {
  parseBirthDate,
  parseEmail,
  parseInterests,
  parseString,
  parseTimezone,
} from '../validation'

interface UserRow {
  id: string
  name: string
  email: string | null
  birth_date: string
  timezone: string
  locale: string
  interests: string
  password_hash: string | null
  created_at: string
  updated_at: string
}

function parseInterestsJson(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

function toUser(row: UserRow): UserProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    birthDate: row.birth_date,
    timezone: row.timezone,
    locale: row.locale,
    interests: parseInterestsJson(row.interests),
    age: calculateAge(row.birth_date, todayDateOnly()),
    zodiac: getZodiacSign(row.birth_date),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function listUsers(): UserProfile[] {
  const rows = getDb()
    .prepare('SELECT * FROM users ORDER BY created_at ASC')
    .all() as unknown as UserRow[]

  return rows.map(toUser)
}

export function getUserById(id: string): UserProfile {
  const row = getDb()
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(id) as unknown as UserRow | undefined

  if (!row) throw ApiError.notFound('Пользователь не найден', { userId: id })
  return toUser(row)
}

export function findUserByEmail(
  email: string
): { user: UserProfile; passwordHash: string | null } | null {
  const row = getDb()
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(email) as unknown as UserRow | undefined

  if (!row) return null
  return { user: toUser(row), passwordHash: row.password_hash ?? null }
}

export interface CreateUserInput {
  name: unknown
  birthDate: unknown
  email?: unknown
  timezone?: unknown
  locale?: unknown
  interests?: unknown
  passwordHash?: string | null
}

export function createUser(input: CreateUserInput): UserProfile {
  const now = new Date().toISOString()
  const db = getDb()

  const user = {
    id: crypto.randomUUID(),
    name: parseString(input.name, 'name', { min: 1, max: 80 }),
    birthDate: parseBirthDate(input.birthDate),
    email: parseEmail(input.email),
    timezone: parseTimezone(input.timezone),
    locale:
      input.locale === undefined || input.locale === null
        ? 'ru-RU'
        : parseString(input.locale, 'locale', { min: 2, max: 16 }),
    interests:
      input.interests === undefined ? [] : parseInterests(input.interests),
    passwordHash: input.passwordHash ?? null,
  }

  try {
    db.prepare(
      `INSERT INTO users
        (id, name, email, birth_date, timezone, locale, interests,
         password_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      user.id,
      user.name,
      user.email,
      user.birthDate,
      user.timezone,
      user.locale,
      JSON.stringify(user.interests),
      user.passwordHash,
      now,
      now
    )
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict(
        'EMAIL_TAKEN',
        'Пользователь с таким email уже существует',
        { field: 'email' }
      )
    }
    throw error
  }

  return getUserById(user.id)
}

export interface UpdateUserInput {
  name?: unknown
  birthDate?: unknown
  email?: unknown
  timezone?: unknown
  locale?: unknown
  interests?: unknown
}

export function updateUser(id: string, input: UpdateUserInput): UserProfile {
  const current = getUserById(id)
  const has = (key: keyof UpdateUserInput) =>
    Object.prototype.hasOwnProperty.call(input, key)

  if (!Object.keys(input).some(key => has(key as keyof UpdateUserInput))) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Передайте хотя бы одно поле для обновления'
    )
  }

  const next = {
    name: has('name')
      ? parseString(input.name, 'name', { min: 1, max: 80 })
      : current.name,
    birthDate: has('birthDate')
      ? parseBirthDate(input.birthDate)
      : current.birthDate,
    email: has('email') ? parseEmail(input.email) : current.email,
    timezone: has('timezone')
      ? parseTimezone(input.timezone)
      : current.timezone,
    locale: has('locale')
      ? parseString(input.locale, 'locale', { min: 2, max: 16 })
      : current.locale,
    interests: has('interests')
      ? parseInterests(input.interests)
      : current.interests,
  }

  try {
    getDb()
      .prepare(
        `UPDATE users
         SET name = ?, birth_date = ?, email = ?, timezone = ?, locale = ?,
             interests = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        next.name,
        next.birthDate,
        next.email,
        next.timezone,
        next.locale,
        JSON.stringify(next.interests),
        new Date().toISOString(),
        id
      )
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict(
        'EMAIL_TAKEN',
        'Пользователь с таким email уже существует',
        { field: 'email' }
      )
    }
    throw error
  }

  return getUserById(id)
}

export function deleteUser(id: string): void {
  getUserById(id)
  getDb().prepare('DELETE FROM users WHERE id = ?').run(id)
}

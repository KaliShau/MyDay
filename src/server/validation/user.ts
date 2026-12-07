import { todayDateOnly } from '@/shared/lib/date'
import { ApiError } from '../http'
import { parseDateOnly, parseString } from './common'

export function parseBirthDate(value: unknown): string {
  const date = parseDateOnly(value, 'birthDate')
  const today = todayDateOnly()
  if (date > today) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Дата рождения не может быть в будущем', { field: 'birthDate' })
  }
  if (date < '1900-01-01') {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Дата рождения должна быть не раньше 1900-01-01', { field: 'birthDate' })
  }
  return date
}

export function parseEmail(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string') {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Поле «email» должно быть строкой', { field: 'email' })
  }
  const email = value.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректный email', { field: 'email' })
  }
  return email
}

export function parsePassword(value: unknown): string {
  if (typeof value !== 'string') {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Пароль должен быть строкой', { field: 'password' })
  }
  if (value.length < 8 || value.length > 128) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Пароль должен содержать от 8 до 128 символов', { field: 'password' })
  }
  return value
}

export function parseLoginPassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 1 || value.length > 128) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Введите пароль', { field: 'password' })
  }
  return value
}

export function parseTimezone(value: unknown): string {
  if (value === undefined || value === null || value === '') return 'UTC'
  if (typeof value !== 'string' || value.length > 64) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректный часовой пояс', { field: 'timezone' })
  }
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
  } catch {
    throw ApiError.badRequest('VALIDATION_ERROR', `Неизвестный часовой пояс «${value}»`, { field: 'timezone' })
  }
  return value
}

export function parseInterests(value: unknown): string[] {
  if (!Array.isArray(value)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Поле «interests» должно быть массивом строк', { field: 'interests' })
  }
  if (value.length > 20) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Можно указать не более 20 интересов', { field: 'interests' })
  }
  const result: string[] = []
  const seen = new Set<string>()
  for (const item of value) {
    const interest = parseString(item, 'interests', { min: 1, max: 50 })
    const key = interest.toLocaleLowerCase('ru-RU')
    if (!seen.has(key)) {
      seen.add(key)
      result.push(interest)
    }
  }
  return result
}

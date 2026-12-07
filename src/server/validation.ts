import { NEWS_TOPICS, type NewsReaction, type NewsTopic } from '@/entities/news'
import { isDateOnly, todayDateOnly } from '@/shared/lib/date'
import { ApiError } from './http'

interface StringOptions {
  min?: number
  max?: number
  trim?: boolean
}

export function parseString(
  value: unknown,
  field: string,
  options: StringOptions = {}
): string {
  const { min = 1, max = 255, trim = true } = options

  if (typeof value !== 'string') {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      `Поле «${field}» должно быть строкой`,
      { field }
    )
  }

  const result = trim ? value.trim() : value
  if (result.length < min || result.length > max) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      `Поле «${field}» должно содержать от ${min} до ${max} символов`,
      { field }
    )
  }

  return result
}

export function optionalString(
  value: unknown,
  field: string,
  options: StringOptions = {}
): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'string' && value.trim() === '') return null
  return parseString(value, field, options)
}

export function parseBoolean(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      `Поле «${field}» должно быть boolean`,
      { field }
    )
  }
  return value
}

export function optionalBoolean(
  value: unknown,
  field: string
): boolean | undefined {
  if (value === undefined) return undefined
  return parseBoolean(value, field)
}

export function parseDateOnly(value: unknown, field = 'date'): string {
  if (typeof value !== 'string' || !isDateOnly(value)) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      `Поле «${field}» должно быть датой в формате YYYY-MM-DD`,
      { field }
    )
  }
  return value
}

export function parseBirthDate(value: unknown): string {
  const date = parseDateOnly(value, 'birthDate')
  const today = todayDateOnly()

  if (date > today) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Дата рождения не может быть в будущем',
      { field: 'birthDate' }
    )
  }

  if (date < '1900-01-01') {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Дата рождения должна быть не раньше 1900-01-01',
      { field: 'birthDate' }
    )
  }

  return date
}

export function parseTime(value: unknown, field: string): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      `Поле «${field}» должно быть временем в формате HH:MM`,
      { field }
    )
  }
  return value
}

export function parseEmail(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string') {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Поле «email» должно быть строкой',
      { field: 'email' }
    )
  }

  const email = value.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректный email', {
      field: 'email',
    })
  }
  return email
}

export function parsePassword(value: unknown): string {
  if (typeof value !== 'string') {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Пароль должен быть строкой',
      { field: 'password' }
    )
  }

  if (value.length < 8 || value.length > 128) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Пароль должен содержать от 8 до 128 символов',
      { field: 'password' }
    )
  }

  return value
}

export function parseLoginPassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 1 || value.length > 128) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Введите пароль',
      { field: 'password' }
    )
  }
  return value
}

export function parseTimezone(value: unknown): string {
  if (value === undefined || value === null || value === '') return 'UTC'
  if (typeof value !== 'string' || value.length > 64) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Некорректный часовой пояс',
      { field: 'timezone' }
    )
  }

  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
  } catch {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      `Неизвестный часовой пояс «${value}»`,
      { field: 'timezone' }
    )
  }
  return value
}

export function parseInterests(value: unknown): string[] {
  if (!Array.isArray(value)) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Поле «interests» должно быть массивом строк',
      { field: 'interests' }
    )
  }

  if (value.length > 20) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Можно указать не более 20 интересов',
      { field: 'interests' }
    )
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

export function parseDaysOfWeek(value: unknown): number[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Поле «daysOfWeek» должно быть непустым массивом чисел от 0 до 6',
      { field: 'daysOfWeek' }
    )
  }

  const days = new Set<number>()
  for (const item of value) {
    if (!Number.isInteger(item) || (item as number) < 0 || (item as number) > 6) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        'Дни недели должны быть целыми числами от 0 (воскресенье) до 6 (суббота)',
        { field: 'daysOfWeek' }
      )
    }
    days.add(item as number)
  }

  return [...days].sort((a, b) => a - b)
}

export function parseColor(value: unknown, field = 'color'): string {
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      `Поле «${field}» должно быть цветом в формате #RRGGBB`,
      { field }
    )
  }
  return value.toLowerCase()
}

export function parseLimit(value: string | null, fallback = 120): number {
  if (!value) return fallback
  const limit = Number(value)
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Параметр limit должен быть целым числом от 1 до 1000',
      { field: 'limit' }
    )
  }
  return limit
}

export function parseId(value: string, field = 'id'): string {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    )
  ) {
    throw ApiError.badRequest('VALIDATION_ERROR', `Некорректный ${field}`, {
      field,
    })
  }
  return value
}

export function parseArticleId(value: string): string {
  if (!/^[0-9a-f]{16}$/.test(value)) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Некорректный идентификатор новости',
      { field: 'articleId' }
    )
  }
  return value
}

export function parseNewsReaction(value: unknown): NewsReaction {
  if (value !== 'like' && value !== 'dislike') {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Реакция должна быть «like» или «dislike»',
      { field: 'reaction' }
    )
  }
  return value
}

export function parseNewsTopics(value: unknown): NewsTopic[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Поле «topics» должно быть непустым массивом тем',
      { field: 'topics' }
    )
  }

  const allowed = new Set<string>(NEWS_TOPICS)
  const result: NewsTopic[] = []

  for (const item of value) {
    if (typeof item !== 'string' || !allowed.has(item)) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        'Неизвестная тема новости',
        { field: 'topics', value: item }
      )
    }
    if (!result.includes(item as NewsTopic)) {
      result.push(item as NewsTopic)
    }
  }

  if (result.length > 6) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'У новости может быть не более 6 тем',
      { field: 'topics' }
    )
  }

  return result
}

export function parseHttpUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректная ссылка', {
      field: 'url',
    })
  }

  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error()
    return url.toString()
  } catch {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректная ссылка', {
      field: 'url',
    })
  }
}

export function parseRange(
  from: string | null,
  to: string | null
): { from: string | null; to: string | null } {
  const parsedFrom = from ? parseDateOnly(from, 'from') : null
  const parsedTo = to ? parseDateOnly(to, 'to') : null

  if (parsedFrom && parsedTo && parsedFrom > parsedTo) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Параметр from не может быть позже to',
      { field: 'from' }
    )
  }

  return { from: parsedFrom, to: parsedTo }
}

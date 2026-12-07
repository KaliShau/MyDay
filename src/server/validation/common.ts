import { isDateOnly } from '@/shared/lib/date'
import { ApiError } from '../http'

interface StringOptions {
  min?: number
  max?: number
  trim?: boolean
}

export function parseString(value: unknown, field: string, options: StringOptions = {}): string {
  const { min = 1, max = 255, trim = true } = options
  if (typeof value !== 'string') {
    throw ApiError.badRequest('VALIDATION_ERROR', `Поле «${field}» должно быть строкой`, { field })
  }
  const result = trim ? value.trim() : value
  if (result.length < min || result.length > max) {
    throw ApiError.badRequest('VALIDATION_ERROR', `Поле «${field}» должно содержать от ${min} до ${max} символов`, { field })
  }
  return result
}

export function optionalString(value: unknown, field: string, options: StringOptions = {}): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'string' && value.trim() === '') return null
  return parseString(value, field, options)
}

export function parseBoolean(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') {
    throw ApiError.badRequest('VALIDATION_ERROR', `Поле «${field}» должно быть boolean`, { field })
  }
  return value
}

export function optionalBoolean(value: unknown, field: string): boolean | undefined {
  if (value === undefined) return undefined
  return parseBoolean(value, field)
}

export function parseDateOnly(value: unknown, field = 'date'): string {
  if (typeof value !== 'string' || !isDateOnly(value)) {
    throw ApiError.badRequest('VALIDATION_ERROR', `Поле «${field}» должно быть датой в формате YYYY-MM-DD`, { field })
  }
  return value
}

export function parseId(value: string, field = 'id'): string {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    throw ApiError.badRequest('VALIDATION_ERROR', `Некорректный ${field}`, { field })
  }
  return value
}

export function parseLimit(value: string | null, fallback = 120): number {
  if (!value) return fallback
  const limit = Number(value)
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Параметр limit должен быть целым числом от 1 до 1000', { field: 'limit' })
  }
  return limit
}

export function parseRange(from: string | null, to: string | null): { from: string | null; to: string | null } {
  const parsedFrom = from ? parseDateOnly(from, 'from') : null
  const parsedTo = to ? parseDateOnly(to, 'to') : null
  if (parsedFrom && parsedTo && parsedFrom > parsedTo) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Параметр from не может быть позже to', { field: 'from' })
  }
  return { from: parsedFrom, to: parsedTo }
}

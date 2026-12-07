import { ApiError } from '../http'

export function parseDaysOfWeek(value: unknown): number[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Поле «daysOfWeek» должно быть непустым массивом чисел от 0 до 6', { field: 'daysOfWeek' })
  }
  const days = new Set<number>()
  for (const item of value) {
    if (!Number.isInteger(item) || (item as number) < 0 || (item as number) > 6) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Дни недели должны быть целыми числами от 0 (воскресенье) до 6 (суббота)', { field: 'daysOfWeek' })
    }
    days.add(item as number)
  }
  return [...days].sort((a, b) => a - b)
}

export function parseColor(value: unknown, field = 'color'): string {
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) {
    throw ApiError.badRequest('VALIDATION_ERROR', `Поле «${field}» должно быть цветом в формате #RRGGBB`, { field })
  }
  return value.toLowerCase()
}

export function parseTime(value: unknown, field: string): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw ApiError.badRequest('VALIDATION_ERROR', `Поле «${field}» должно быть временем в формате HH:MM`, { field })
  }
  return value
}

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/

export const WEEKDAYS_RU = [
  'воскресенье',
  'понедельник',
  'вторник',
  'среда',
  'четверг',
  'пятница',
  'суббота',
] as const

export const WEEKDAYS_SHORT_RU = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] as const

export type ZodiacKey =
  | 'capricorn'
  | 'aquarius'
  | 'pisces'
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'

export interface ZodiacSign {
  key: ZodiacKey
  name: string
  symbol: string
}

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { key: 'capricorn', name: 'Козерог', symbol: '♑' },
  { key: 'aquarius', name: 'Водолей', symbol: '♒' },
  { key: 'pisces', name: 'Рыбы', symbol: '♓' },
  { key: 'aries', name: 'Овен', symbol: '♈' },
  { key: 'taurus', name: 'Телец', symbol: '♉' },
  { key: 'gemini', name: 'Близнецы', symbol: '♊' },
  { key: 'cancer', name: 'Рак', symbol: '♋' },
  { key: 'leo', name: 'Лев', symbol: '♌' },
  { key: 'virgo', name: 'Дева', symbol: '♍' },
  { key: 'libra', name: 'Весы', symbol: '♎' },
  { key: 'scorpio', name: 'Скорпион', symbol: '♏' },
  { key: 'sagittarius', name: 'Стрелец', symbol: '♐' },
]

/** Первый день каждого знака (month — 1..12). */
const ZODIAC_STARTS: Array<{ month: number; day: number; index: number }> = [
  { month: 1, day: 20, index: 1 },
  { month: 2, day: 19, index: 2 },
  { month: 3, day: 21, index: 3 },
  { month: 4, day: 20, index: 4 },
  { month: 5, day: 21, index: 5 },
  { month: 6, day: 21, index: 6 },
  { month: 7, day: 23, index: 7 },
  { month: 8, day: 23, index: 8 },
  { month: 9, day: 23, index: 9 },
  { month: 10, day: 23, index: 10 },
  { month: 11, day: 22, index: 11 },
  { month: 12, day: 22, index: 0 },
]

/** Проверяет строку формата YYYY-MM-DD и реальность календарной даты. */
export function isDateOnly(value: string): boolean {
  const match = DATE_ONLY_RE.exec(value)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export function parseDateParts(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return { year, month, day }
}

export function todayDateOnly(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

/** 0 — воскресенье, 1 — понедельник, ... 6 — суббота. */
export function getWeekdayIndex(date: string): number {
  const { year, month, day } = parseDateParts(date)
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

export function getWeekdayName(date: string): string {
  return WEEKDAYS_RU[getWeekdayIndex(date)]
}

/** Полное количество лет на указанную дату. */
export function calculateAge(birthDate: string, onDate = todayDateOnly()): number {
  const birth = parseDateParts(birthDate)
  const current = parseDateParts(onDate)

  let age = current.year - birth.year
  const hadBirthday =
    current.month > birth.month ||
    (current.month === birth.month && current.day >= birth.day)

  if (!hadBirthday) age -= 1
  return Math.max(0, age)
}

export function getZodiacSign(birthDate: string): ZodiacSign {
  const { month, day } = parseDateParts(birthDate)
  let index = 0 // до 20 января — Козерог

  for (const start of ZODIAC_STARTS) {
    if (month > start.month || (month === start.month && day >= start.day)) {
      index = start.index
    }
  }

  return ZODIAC_SIGNS[index]
}

export function addDays(date: string, delta: number): string {
  const { year, month, day } = parseDateParts(date)
  const next = new Date(Date.UTC(year, month - 1, day + delta))
  return next.toISOString().slice(0, 10)
}

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const MONTH_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatDateLong(date: string): string {
  const { year, month, day } = parseDateParts(date)
  return LONG_DATE_FORMATTER.format(new Date(Date.UTC(year, month - 1, day)))
}

export function formatDateShort(date: string): string {
  const { year, month, day } = parseDateParts(date)
  return SHORT_DATE_FORMATTER.format(new Date(Date.UTC(year, month - 1, day)))
}

export function formatMonth(date: string): string {
  const { year, month } = parseDateParts(date)
  return MONTH_FORMATTER.format(new Date(Date.UTC(year, month - 1, 1)))
}

const PUBLISHED_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

/** Понятная отметка времени публикации новости. */
export function formatPublishedAt(value: string | null): string {
  if (!value) return 'дата не указана'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'дата не указана'

  const diffMs = Date.now() - date.getTime()
  if (diffMs >= 0 && diffMs < 60 * 60 * 1000) {
    const minutes = Math.max(1, Math.round(diffMs / 60000))
    return `${minutes} мин назад`
  }

  return PUBLISHED_FORMATTER.format(date).replace(' г.', '')
}

export function getGreeting(now = new Date()): string {
  const hour = now.getHours()
  if (hour < 6) return 'Доброй ночи'
  if (hour < 12) return 'Доброе утро'
  if (hour < 18) return 'Добрый день'
  return 'Добрый вечер'
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('')
}

export { DATE_ONLY_RE }

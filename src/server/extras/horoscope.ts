import type { Horoscope } from '@/entities/extras'
import type { ZodiacSign } from '@/shared/lib/date'
import { ADVICE, AFFIRMATIONS, HOROSCOPE, HOROSCOPE_DISCLAIMER, LUCKY_COLORS } from './constants'

function hashString(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function pick<T>(items: T[], value: string): T {
  return items[hashString(value) % items.length]
}

export function getHoroscope(zodiac: ZodiacSign, date: string): Horoscope {
  const general = pick(HOROSCOPE[zodiac.key], `${zodiac.key}:${date}:general`)
  const advice = pick(ADVICE, `${zodiac.key}:${date}:advice`)
  const affirmation = pick(AFFIRMATIONS, `${zodiac.key}:${date}:affirmation`)
  const energy = 1 + (hashString(`${zodiac.key}:${date}:energy`) % 5)
  const luckyNumber = 1 + (hashString(`${zodiac.key}:${date}:number`) % 9)
  const luckyColor = pick(LUCKY_COLORS, `${zodiac.key}:${date}:color`)

  return {
    date,
    zodiac,
    general,
    advice,
    affirmation,
    energy,
    luckyNumber,
    luckyColor,
    disclaimer: HOROSCOPE_DISCLAIMER,
  }
}

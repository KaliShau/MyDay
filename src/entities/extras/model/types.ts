import type { ZodiacSign } from '@/shared/lib/date'

export interface Horoscope {
  date: string
  zodiac: ZodiacSign
  general: string
  advice: string
  affirmation: string
  energy: number
  luckyNumber: number
  luckyColor: string
  disclaimer: string
}

export interface TarotCard {
  key: string
  name: string
  symbol: string
  upright: string
  reversed: string
}

export interface TarotDraw {
  date: string
  card: TarotCard
  reversed: boolean
  meaning: string
  drawnAt: string
  rule: string
}

export interface DiceRoll {
  id: string
  date: string
  value: number
  createdAt: string
}

export interface DiceHistory {
  date: string
  rolls: DiceRoll[]
  rule: string
}

export interface ExtrasView {
  date: string
  horoscope: Horoscope
  tarot: TarotDraw | null
  tarotRule: string
  dice: DiceHistory
}

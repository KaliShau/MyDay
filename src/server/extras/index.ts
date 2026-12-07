import type { ExtrasView } from '@/entities/extras'
import { getUserById } from '../users'
import { TAROT_RULE } from './constants'
import { getDiceHistory } from './dice'
import { getHoroscope } from './horoscope'
import { getTarotDraw } from './tarot'

export function getExtrasView(userId: string, date: string): ExtrasView {
  const user = getUserById(userId)
  return {
    date,
    horoscope: getHoroscope(user.zodiac, date),
    tarot: getTarotDraw(userId, date),
    tarotRule: TAROT_RULE,
    dice: getDiceHistory(userId, date),
  }
}

export { getHoroscope } from './horoscope'
export { drawTarot, getTarotDraw } from './tarot'
export { getDiceHistory, rollDice } from './dice'
export { DICE_RULE, HOROSCOPE_DISCLAIMER, TAROT_RULE } from './constants'

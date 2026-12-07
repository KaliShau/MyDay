import type { DiceHistory, DiceRoll } from '@/entities/extras'
import { apiRequest } from '@/shared/api'
import { DICE_API } from '@/shared/const/api.const'

export function rollDice(date: string): Promise<{
  roll: DiceRoll
  history: DiceHistory
}> {
  return apiRequest<{ roll: DiceRoll; history: DiceHistory }>(DICE_API.roll(), {
    method: 'POST',
    body: JSON.stringify({ date }),
  })
}

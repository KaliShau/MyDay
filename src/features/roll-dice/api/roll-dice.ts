import type { DiceHistory, DiceRoll } from '@/entities/extras'
import { apiRequest } from '@/shared/api'

export function rollDice(date: string): Promise<{
  roll: DiceRoll
  history: DiceHistory
}> {
  return apiRequest<{ roll: DiceRoll; history: DiceHistory }>(
    '/api/extras/dice',
    {
      method: 'POST',
      body: JSON.stringify({ date }),
    }
  )
}

import type { TarotDraw } from '@/entities/extras'
import { apiRequest } from '@/shared/api'
import { TAROT_API } from '@/shared/const/api.const'

export interface TarotResponse {
  draw: TarotDraw
  rule: string
}

export function drawTarot(date: string): Promise<TarotResponse> {
  return apiRequest<TarotResponse>(TAROT_API.drawTarot(), {
    method: 'POST',
    body: JSON.stringify({ date }),
  })
}

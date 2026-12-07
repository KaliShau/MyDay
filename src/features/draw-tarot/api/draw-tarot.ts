import type { TarotDraw } from '@/entities/extras'
import { apiRequest } from '@/shared/api'

export interface TarotResponse {
  draw: TarotDraw
  rule: string
}

export function drawTarot(date: string): Promise<TarotResponse> {
  return apiRequest<TarotResponse>('/api/extras/tarot', {
    method: 'POST',
    body: JSON.stringify({ date }),
  })
}

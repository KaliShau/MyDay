import type { NewsAdaptation } from '@/entities/news'
import { apiRequest } from '@/shared/api'

export function resetNewsAdaptation(): Promise<NewsAdaptation> {
  return apiRequest<NewsAdaptation>('/api/news/adaptation', {
    method: 'DELETE',
  })
}

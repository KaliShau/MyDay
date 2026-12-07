import type { NewsAdaptation } from '@/entities/news'
import { apiRequest } from '@/shared/api'
import { NEWS_API } from '@/shared/const/api.const'

export function resetNewsAdaptation(): Promise<NewsAdaptation> {
  return apiRequest<NewsAdaptation>(NEWS_API.resetNewsAdaption(), {
    method: 'DELETE',
  })
}

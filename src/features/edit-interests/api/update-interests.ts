import type { UserProfile } from '@/entities/user'
import { apiRequest } from '@/shared/api'
import { USER_API } from '@/shared/const/api.const'

export function updateInterests(
  userId: string,
  interests: string[]
): Promise<UserProfile> {
  return apiRequest<UserProfile>(USER_API.updateInterests(userId), {
    method: 'PATCH',
    body: JSON.stringify({ interests }),
  })
}

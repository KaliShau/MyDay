import type { UserProfile } from '@/entities/user'
import { apiRequest } from '@/shared/api'

export function updateInterests(
  userId: string,
  interests: string[]
): Promise<UserProfile> {
  return apiRequest<UserProfile>(`/api/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({ interests }),
  })
}

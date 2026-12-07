import { apiRequest } from '@/shared/api'
import { AUTH_API } from '@/shared/const/api.const'

export function logout(): Promise<void> {
  return apiRequest<void>(AUTH_API.logout(), { method: 'POST' })
}

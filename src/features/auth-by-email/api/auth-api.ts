import type { UserProfile } from '@/entities/user'
import { apiRequest } from '@/shared/api'
import type { LoginPayload, RegisterPayload } from '../model/types'
import { AUTH_API } from '@/shared/const/api.const'

export function login(payload: LoginPayload): Promise<UserProfile> {
  return apiRequest<UserProfile>(AUTH_API.login(), {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function register(payload: RegisterPayload): Promise<UserProfile> {
  return apiRequest<UserProfile>(AUTH_API.register(), {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

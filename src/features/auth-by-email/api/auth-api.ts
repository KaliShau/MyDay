import type { UserProfile } from '@/entities/user'
import { apiRequest } from '@/shared/api'
import type { LoginPayload, RegisterPayload } from '../model/types'

export function login(payload: LoginPayload): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function register(payload: RegisterPayload): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

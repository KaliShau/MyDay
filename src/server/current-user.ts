import type { NextRequest } from 'next/server'
import { getSessionUserIdFromRequest } from './auth'
import { ApiError } from './http'
import { parseId } from './validation'

/**
 * Пользователь всегда берётся из серверной сессии. Явный userId разрешён
 * только если совпадает с сессией — это защищает данные от подмены.
 */
export function resolveUserId(
  request: NextRequest,
  explicitUserId?: unknown
): string {
  const sessionUserId = getSessionUserIdFromRequest(request)

  if (!sessionUserId) {
    throw new ApiError(
      401,
      'UNAUTHORIZED',
      'Нужно войти в аккаунт по email'
    )
  }

  const requested =
    (typeof explicitUserId === 'string' && explicitUserId.trim()) ||
    request.headers.get('x-user-id') ||
    request.nextUrl.searchParams.get('userId')

  if (requested) {
    const id = parseId(requested, 'userId')
    if (id !== sessionUserId) {
      throw new ApiError(
        403,
        'FORBIDDEN',
        'Нельзя получить доступ к данным другого пользователя'
      )
    }
  }

  return sessionUserId
}

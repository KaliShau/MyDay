import type { NextRequest } from 'next/server'
import { ApiError, handleApi, json, readJsonBody } from '@/server/http'
import { startSession } from '@/server/auth'
import { verifyPassword } from '@/server/password'
import { findUserByEmail } from '@/server/users'
import { parseEmail, parseLoginPassword } from '@/server/validation'

export async function POST(request: NextRequest) {
  return handleApi(async () => {
    const body = await readJsonBody(request)
    const email = parseEmail(body.email)
    const password = parseLoginPassword(body.password)

    if (!email) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Введите email', {
        field: 'email',
      })
    }

    const found = findUserByEmail(email)
    const valid =
      found?.passwordHash !== null &&
      found?.passwordHash !== undefined &&
      (await verifyPassword(password, found.passwordHash))

    if (!found || !valid) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Неверный email или пароль'
      )
    }

    await startSession(found.user.id)
    return json(found.user)
  })
}

import type { NextRequest } from 'next/server'
import { ApiError, created, handleApi, readJsonBody } from '@/server/http'
import { startSession } from '@/server/auth'
import { hashPassword } from '@/server/password'
import { createUser } from '@/server/users'
import { parseEmail, parsePassword } from '@/server/validation'

export async function POST(request: NextRequest) {
  return handleApi(async () => {
    const body = await readJsonBody(request)
    const email = parseEmail(body.email)
    if (!email) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Введите email', {
        field: 'email',
      })
    }

    const passwordHash = await hashPassword(parsePassword(body.password))
    const user = createUser({
      name: body.name,
      birthDate: body.birthDate,
      email,
      timezone: body.timezone,
      locale: body.locale,
      interests: body.interests,
      passwordHash,
    })

    await startSession(user.id)
    return created(user)
  })
}

import { connection, type NextRequest } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import { ApiError, handleApi, json } from '@/server/http'
import { getNewsFeed } from '@/server/news'
import { isDateOnly } from '@/shared/lib/date'

export async function GET(request: NextRequest) {
  await connection()

  return handleApi(async () => {
    const user = await requireCurrentUser()
    const search = request.nextUrl.searchParams
    const rawDate = search.get('date')
    const rawLimit = search.get('limit')

    const limit = rawLimit ? Number(rawLimit) : 24
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        'Параметр limit должен быть целым числом от 1 до 50',
        { field: 'limit' }
      )
    }

    return json(
      await getNewsFeed(user.id, {
        date: rawDate && isDateOnly(rawDate) ? rawDate : undefined,
        limit,
      })
    )
  })
}

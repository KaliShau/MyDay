import { connection, type NextRequest } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import { getHoroscope } from '@/server/extras'
import { handleApi, json } from '@/server/http'
import { parseDateOnly } from '@/server/validation'
import { todayDateOnly } from '@/shared/lib/date'

export async function GET(request: NextRequest) {
  await connection()

  return handleApi(async () => {
    const user = await requireCurrentUser()
    const rawDate = request.nextUrl.searchParams.get('date')
    const date = rawDate ? parseDateOnly(rawDate) : todayDateOnly()

    return json(getHoroscope(user.zodiac, date))

  })
}

import { connection, type NextRequest } from 'next/server'
import { getDayView } from '@/server/calendar'
import { resolveUserId } from '@/server/current-user'
import { handleApi, json } from '@/server/http'

export async function GET(request: NextRequest) {
  await connection()

  return handleApi(() => {
    const userId = resolveUserId(request)
    const date = request.nextUrl.searchParams.get('date')
    return json(getDayView(userId, date))
  })
}

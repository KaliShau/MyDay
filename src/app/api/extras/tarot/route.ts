import { connection, type NextRequest } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import { drawTarot, getTarotDraw, TAROT_RULE } from '@/server/extras'
import { handleApi, json, readJsonBody } from '@/server/http'
import { parseDateOnly } from '@/server/validation'
import { todayDateOnly } from '@/shared/lib/date'

async function parseRequestDate(request: NextRequest): Promise<string> {
  const rawQuery = request.nextUrl.searchParams.get('date')
  if (rawQuery) return parseDateOnly(rawQuery)

  try {
    const body = await readJsonBody(request)
    return body.date === undefined || body.date === null
      ? todayDateOnly()
      : parseDateOnly(body.date)
  } catch {
    return todayDateOnly()
  }
}

export async function GET(request: NextRequest) {
  await connection()

  return handleApi(async () => {
    const user = await requireCurrentUser()
    const rawDate = request.nextUrl.searchParams.get('date')
    const date = rawDate ? parseDateOnly(rawDate) : todayDateOnly()

    return json({ draw: getTarotDraw(user.id, date), rule: TAROT_RULE })

  })
}

export async function POST(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireCurrentUser()
    const date = await parseRequestDate(request)
    return json({ draw: drawTarot(user.id, date), rule: TAROT_RULE })
  })
}

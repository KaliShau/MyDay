import { connection, type NextRequest } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import { getDiceHistory, rollDice } from '@/server/extras'
import { handleApi, json, readJsonBody } from '@/server/http'
import { parseDateOnly } from '@/server/validation'
import { todayDateOnly } from '@/shared/lib/date'

function resolveDate(value: string | null | undefined): string {
  return value ? parseDateOnly(value) : todayDateOnly()
}

export async function GET(request: NextRequest) {
  await connection()

  return handleApi(async () => {
    const user = await requireCurrentUser()
    const date = resolveDate(request.nextUrl.searchParams.get('date'))
    return json(getDiceHistory(user.id, date))

  })
}

export async function POST(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireCurrentUser()
    let body: Record<string, unknown> = {}
    try {
      body = await readJsonBody(request)
    } catch {
      // Тело для броска кубика необязательно — дата может прийти в query.
    }
    const date = resolveDate(
      typeof body.date === 'string' ? body.date : undefined
    )
    const roll = rollDice(user.id, date)

    return json({ roll, history: getDiceHistory(user.id, date) })
  })
}

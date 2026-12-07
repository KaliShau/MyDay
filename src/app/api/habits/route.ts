import { connection, type NextRequest } from 'next/server'
import { resolveUserId } from '@/server/current-user'
import { created, handleApi, json, readJsonBody } from '@/server/http'
import { createHabit, listHabits } from '@/server/habits'

export async function GET(request: NextRequest) {
  await connection()

  return handleApi(() => {
    const userId = resolveUserId(request)
    const includeArchived = ['1', 'true'].includes(
      request.nextUrl.searchParams.get('includeArchived') ?? ''
    )
    return json(listHabits(userId, { includeArchived }))
  })
}

export async function POST(request: NextRequest) {
  return handleApi(async () => {
    const body = await readJsonBody(request)
    const userId = resolveUserId(request, body.userId)
    return created(
      createHabit(userId, {
        title: body.title,
        description: body.description,
        color: body.color,
        icon: body.icon,
        daysOfWeek: body.daysOfWeek,
      })
    )
  })
}

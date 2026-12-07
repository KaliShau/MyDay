import { connection, type NextRequest } from 'next/server'
import { createEvent, listEvents } from '@/server/calendar'
import { resolveUserId } from '@/server/current-user'
import { created, handleApi, json, readJsonBody } from '@/server/http'

export async function GET(request: NextRequest) {
  await connection()

  return handleApi(() => {
    const userId = resolveUserId(request)
    const searchParams = request.nextUrl.searchParams
    return json(
      listEvents(userId, {
        from: searchParams.get('from'),
        to: searchParams.get('to'),
      })
    )
  })
}

export async function POST(request: NextRequest) {
  return handleApi(async () => {
    const body = await readJsonBody(request)
    const userId = resolveUserId(request, body.userId)
    return created(
      createEvent(userId, {
        title: body.title,
        date: body.date,
        description: body.description,
        location: body.location,
        startTime: body.startTime,
        endTime: body.endTime,
        allDay: body.allDay,
        color: body.color,
      })
    )
  })
}

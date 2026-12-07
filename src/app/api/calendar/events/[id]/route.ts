import { connection, type NextRequest } from 'next/server'
import { deleteEvent, getEventById, updateEvent } from '@/server/calendar'
import { handleApi, json, noContent, readJsonBody } from '@/server/http'
import { parseId } from '@/server/validation'

type EventRouteContext = { params: Promise<{ id: string }> }

export async function GET(
  _request: NextRequest,
  { params }: EventRouteContext
) {
  await connection()

  return handleApi(async () => {
    const { id } = await params
    return json(getEventById(parseId(id)))
  })
}

export async function PATCH(
  request: NextRequest,
  { params }: EventRouteContext
) {
  return handleApi(async () => {
    const { id } = await params
    const body = await readJsonBody(request)
    return json(updateEvent(parseId(id), body))
  })
}

export async function DELETE(
  _request: NextRequest,
  { params }: EventRouteContext
) {
  return handleApi(async () => {
    const { id } = await params
    deleteEvent(parseId(id))
    return noContent()
  })
}

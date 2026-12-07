import { connection, type NextRequest } from 'next/server'
import { handleApi, json, noContent, readJsonBody } from '@/server/http'
import {
  deleteHabit,
  getHabitById,
  updateHabit,
} from '@/server/habits'
import { parseId } from '@/server/validation'

type HabitRouteContext = { params: Promise<{ id: string }> }

export async function GET(
  _request: NextRequest,
  { params }: HabitRouteContext
) {
  await connection()

  return handleApi(async () => {
    const { id } = await params
    return json(getHabitById(parseId(id)))
  })
}

export async function PATCH(
  request: NextRequest,
  { params }: HabitRouteContext
) {
  return handleApi(async () => {
    const { id } = await params
    const body = await readJsonBody(request)
    return json(updateHabit(parseId(id), body))
  })
}

export async function DELETE(
  _request: NextRequest,
  { params }: HabitRouteContext
) {
  return handleApi(async () => {
    const { id } = await params
    deleteHabit(parseId(id))
    return noContent()
  })
}

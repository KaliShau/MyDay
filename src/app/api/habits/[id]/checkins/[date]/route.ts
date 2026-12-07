import type { NextRequest } from 'next/server'
import { handleApi, json, noContent, readJsonBody } from '@/server/http'
import { deleteCheckin, upsertCheckin } from '@/server/habits'
import { parseDateOnly, parseId } from '@/server/validation'

type CheckinContext = { params: Promise<{ id: string; date: string }> }

export async function PUT(
  request: NextRequest,
  { params }: CheckinContext
) {
  return handleApi(async () => {
    const { id, date } = await params
    const body = await readJsonBody(request)
    return json(
      upsertCheckin(parseId(id), parseDateOnly(date), {
        completed: body.completed,
        note: body.note,
      })
    )
  })
}

export async function DELETE(
  _request: NextRequest,
  { params }: CheckinContext
) {
  return handleApi(async () => {
    const { id, date } = await params
    deleteCheckin(parseId(id), parseDateOnly(date))
    return noContent()
  })
}

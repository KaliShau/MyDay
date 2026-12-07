import { connection, type NextRequest } from 'next/server'
import { handleApi, json } from '@/server/http'
import { listCheckins } from '@/server/habits'
import { parseId } from '@/server/validation'

type HabitCheckinsContext = { params: Promise<{ id: string }> }

export async function GET(
  request: NextRequest,
  { params }: HabitCheckinsContext
) {
  await connection()

  return handleApi(async () => {
    const { id } = await params
    const searchParams = request.nextUrl.searchParams
    return json(
      listCheckins(parseId(id), {
        from: searchParams.get('from'),
        to: searchParams.get('to'),
        limit: searchParams.get('limit'),
      })
    )
  })
}

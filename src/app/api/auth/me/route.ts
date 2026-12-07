import { connection } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import { handleApi, json } from '@/server/http'

export async function GET() {
  await connection()

  return handleApi(async () => {
    return json(await requireCurrentUser())
  })
}

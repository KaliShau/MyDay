import { connection } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import { handleApi, json } from '@/server/http'
import {
  getNewsAdaptation,
  resetNewsAdaptation,
} from '@/server/news'

export async function GET() {
  await connection()

  return handleApi(async () => {
    const user = await requireCurrentUser()
    return json(getNewsAdaptation(user.id))
  })
}

export async function DELETE() {
  return handleApi(async () => {
    const user = await requireCurrentUser()
    return json(resetNewsAdaptation(user.id))
  })
}

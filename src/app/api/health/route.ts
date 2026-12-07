import { connection } from 'next/server'
import { getDb } from '@/server/db'
import { handleApi, json } from '@/server/http'

export async function GET() {
  await connection()

  return handleApi(() => {
    const userCount = getDb()
      .prepare('SELECT COUNT(*) AS count FROM users')
      .get() as unknown as { count: number }

    return json({
      status: 'ok',
      database: 'ok',
      users: Number(userCount.count),
      time: new Date().toISOString(),
    })
  })
}

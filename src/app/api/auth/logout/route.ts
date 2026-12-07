import { handleApi, noContent } from '@/server/http'
import { clearSession } from '@/server/auth'

export async function POST() {
  return handleApi(async () => {
    await clearSession()
    return noContent()
  })
}

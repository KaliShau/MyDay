import { connection, type NextRequest } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import {
  ApiError,
  handleApi,
  json,
  noContent,
  readJsonBody,
} from '@/server/http'
import { deleteUser, getUserById, updateUser } from '@/server/users'
import { parseId } from '@/server/validation'

type UserRouteContext = { params: Promise<{ id: string }> }

async function requireOwnUser(id: string) {
  const user = await requireCurrentUser()
  const parsedId = parseId(id)

  if (parsedId !== user.id) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Нельзя получить доступ к профилю другого пользователя'
    )
  }

  return parsedId
}

export async function GET(
  _request: NextRequest,
  { params }: UserRouteContext
) {
  await connection()

  return handleApi(async () => {
    const { id } = await params
    return json(getUserById(await requireOwnUser(id)))
  })
}

export async function PATCH(
  request: NextRequest,
  { params }: UserRouteContext
) {
  return handleApi(async () => {
    const { id } = await params
    const userId = await requireOwnUser(id)
    const body = await readJsonBody(request)
    return json(updateUser(userId, body))
  })
}

export async function DELETE(
  _request: NextRequest,
  { params }: UserRouteContext
) {
  return handleApi(async () => {
    const { id } = await params
    deleteUser(await requireOwnUser(id))
    return noContent()
  })
}

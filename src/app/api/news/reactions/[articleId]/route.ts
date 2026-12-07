import { connection, type NextRequest } from 'next/server'
import { requireCurrentUser } from '@/server/auth'
import { handleApi, json, readJsonBody } from '@/server/http'
import {
  deleteNewsReaction,
  getNewsAdaptation,
  saveNewsReaction,
} from '@/server/news'
import {
  parseArticleId,
  parseHttpUrl,
  parseNewsReaction,
  parseNewsTopics,
  parseString,
} from '@/server/validation'

type ReactionRouteContext = { params: Promise<{ articleId: string }> }

export async function PUT(
  request: NextRequest,
  { params }: ReactionRouteContext
) {
  return handleApi(async () => {
    const user = await requireCurrentUser()
    const { articleId } = await params
    const id = parseArticleId(articleId)
    const body = await readJsonBody(request)
    const result = saveNewsReaction(user.id, {
      articleId: id,
      reaction: parseNewsReaction(body.reaction),
      title: parseString(body.title, 'title', { min: 1, max: 300 }),
      source: parseString(body.source, 'source', { min: 1, max: 120 }),
      url: parseHttpUrl(body.url),
      topics: parseNewsTopics(body.topics),
    })

    return json(result)
  })
}

export async function DELETE(
  _request: NextRequest,
  { params }: ReactionRouteContext
) {
  return handleApi(async () => {
    const user = await requireCurrentUser()
    const { articleId } = await params
    return json(deleteNewsReaction(user.id, parseArticleId(articleId)))
  })
}

export async function GET(
  _request: NextRequest,
  { params }: ReactionRouteContext
) {
  await connection()

  return handleApi(async () => {
    const user = await requireCurrentUser()
    const { articleId } = await params
    const id = parseArticleId(articleId)
    const adaptation = getNewsAdaptation(user.id)
    const reaction =
      adaptation.reactions.find(item => item.articleId === id) ?? null

    return json({ reaction, adaptation })
  })
}

import { ApiError } from '../http'

export { getNewsFeed } from './feed'
export {
  deleteNewsReaction,
  getNewsAdaptation,
  resetNewsAdaptation,
  saveNewsReaction,
} from './adaptation'
export type { SaveNewsReactionInput } from './adaptation'

export function requireArticleId(value: string): string {
  if (!/^[0-9a-f]{16}$/.test(value)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректный идентификатор новости', { field: 'articleId' })
  }
  return value
}

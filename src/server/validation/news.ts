import { NEWS_TOPICS, type NewsReaction, type NewsTopic } from '@/entities/news'
import { ApiError } from '../http'

export function parseArticleId(value: string): string {
  if (!/^[0-9a-f]{16}$/.test(value)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректный идентификатор новости', { field: 'articleId' })
  }
  return value
}

export function parseNewsReaction(value: unknown): NewsReaction {
  if (value !== 'like' && value !== 'dislike') {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Реакция должна быть «like» или «dislike»', { field: 'reaction' })
  }
  return value
}

export function parseNewsTopics(value: unknown): NewsTopic[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Поле «topics» должно быть непустым массивом тем', { field: 'topics' })
  }
  const allowed = new Set<string>(NEWS_TOPICS)
  const result: NewsTopic[] = []
  for (const item of value) {
    if (typeof item !== 'string' || !allowed.has(item)) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Неизвестная тема новости', { field: 'topics', value: item })
    }
    if (!result.includes(item as NewsTopic)) result.push(item as NewsTopic)
  }
  if (result.length > 6) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'У новости может быть не более 6 тем', { field: 'topics' })
  }
  return result
}

export function parseHttpUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректная ссылка', { field: 'url' })
  }
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error()
    return url.toString()
  } catch {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Некорректная ссылка', { field: 'url' })
  }
}

import type {
  NewsAdaptation,
  NewsArticle,
  NewsReaction,
} from '@/entities/news'
import { apiRequest } from '@/shared/api'

export interface NewsReactionResponse {
  articleId: string
  reaction: NewsReaction
  adaptation: NewsAdaptation
}

function snapshot(article: NewsArticle) {
  return {
    title: article.title,
    source: article.source,
    url: article.url,
    topics: article.topics,
  }
}

export function saveNewsReaction(
  article: NewsArticle,
  reaction: NewsReaction
): Promise<NewsReactionResponse> {
  return apiRequest<NewsReactionResponse>(
    `/api/news/reactions/${article.id}`,
    {
      method: 'PUT',
      body: JSON.stringify({ reaction, ...snapshot(article) }),
    }
  )
}

export function clearNewsReaction(articleId: string): Promise<NewsAdaptation> {
  return apiRequest<NewsAdaptation>(`/api/news/reactions/${articleId}`, {
    method: 'DELETE',
  })
}

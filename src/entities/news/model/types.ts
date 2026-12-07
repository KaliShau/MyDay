export const NEWS_TOPICS = [
  'технологии',
  'наука',
  'бизнес',
  'политика',
  'мир',
  'спорт',
  'культура',
  'кино',
  'музыка',
  'путешествия',
  'здоровье',
  'авто',
] as const

export type NewsTopic = (typeof NEWS_TOPICS)[number]

export type NewsReaction = 'like' | 'dislike'

export interface NewsArticle {
  id: string
  title: string
  summary: string | null
  url: string
  source: string
  sourceId: string
  publishedAt: string | null
  topics: string[]
  score: number
  reasons: string[]
  reaction: NewsReaction | null
}

export interface NewsSourceStatus {
  sourceId: string
  name: string
  ok: boolean
  cached: boolean
  articleCount: number
  error: string | null
  fetchedAt: string | null
}

export interface NewsTopicWeight {
  topic: string
  weight: number
  likes: number
  dislikes: number
}

export interface NewsReactionRecord {
  articleId: string
  title: string
  source: string
  url: string
  topics: string[]
  reaction: NewsReaction
  createdAt: string
  updatedAt: string
}

export interface NewsAdaptation {
  likes: number
  dislikes: number
  updatedAt: string | null
  topics: NewsTopicWeight[]
  reactions: NewsReactionRecord[]
}

export interface NewsFeed {
  date: string
  generatedAt: string
  articles: NewsArticle[]
  sources: NewsSourceStatus[]
  interests: string[]
  adaptation: NewsAdaptation
  unavailable: boolean
  message: string | null
}

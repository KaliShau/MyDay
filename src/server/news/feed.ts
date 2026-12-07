import type { NewsArticle, NewsFeed } from '@/entities/news'
import { NEWS_TOPICS } from '@/entities/news'
import { todayDateOnly } from '@/shared/lib/date'
import { getUserById } from '../users'
import { getNewsAdaptation } from './adaptation'
import { getRawFeed, type RawArticle } from './rss'
import { MAX_PER_SOURCE_IN_FEED, MAX_TOPIC_WEIGHT } from './sources'

function articleScore(
  article: RawArticle,
  interests: string[],
  weights: Record<string, number>
): { score: number; reasons: string[] } {
  const reasons: string[] = []
  const normalizedInterests = new Set(
    interests.map(interest => interest.toLocaleLowerCase('ru-RU'))
  )
  let score = 0

  for (const topic of article.topics) {
    if (normalizedInterests.has(topic)) {
      score += 3
      reasons.push(`совпадение с интересом «${topic}»`)
    }
    const weight = weights[topic] ?? 0
    if (weight > 0) {
      score += Math.min(weight, MAX_TOPIC_WEIGHT) * 0.8
      reasons.push(`вы отмечали тему «${topic}» как интересную`)
    } else if (weight < 0) {
      score += Math.max(weight, -MAX_TOPIC_WEIGHT) * 0.8
      reasons.push(`тема «${topic}» ниже из-за отметок «не интересно»`)
    }
  }

  const title = article.title.toLocaleLowerCase('ru-RU')
  for (const interest of interests) {
    const normalized = interest.toLocaleLowerCase('ru-RU')
    if (
      !NEWS_TOPICS.includes(normalized as (typeof NEWS_TOPICS)[number]) &&
      normalized.length >= 3 &&
      title.includes(normalized)
    ) {
      score += 2
      reasons.push(`в заголовке упомянуто «${interest}»`)
    }
  }

  if (article.publishedAt) {
    const hours = (Date.now() - new Date(article.publishedAt).getTime()) / 3.6e6
    if (hours >= 0 && hours <= 6) {
      score += 2
      reasons.push('свежая публикация')
    } else if (hours > 6 && hours <= 24) {
      score += 1
      reasons.push('опубликовано за последние сутки')
    }
  }

  reasons.push(`источник: ${article.source}`)
  return { score, reasons: [...new Set(reasons)].slice(0, 4) }
}

function diversify(articles: NewsArticle[], limit: number): NewsArticle[] {
  const picked: NewsArticle[] = []
  const perSource = new Map<string, number>()
  for (const article of articles) {
    const count = perSource.get(article.sourceId) ?? 0
    if (count >= MAX_PER_SOURCE_IN_FEED) continue
    perSource.set(article.sourceId, count + 1)
    picked.push(article)
    if (picked.length >= limit) return picked
  }
  for (const article of articles) {
    if (picked.length >= limit) break
    if (!picked.includes(article)) picked.push(article)
  }
  return picked
}

export async function getNewsFeed(
  userId: string,
  options: { date?: string; limit?: number } = {}
): Promise<NewsFeed> {
  const user = getUserById(userId)
  const limit = options.limit ?? 6
  const date = options.date ?? todayDateOnly()
  const adaptation = getNewsAdaptation(userId)
  const raw = await getRawFeed()

  const weights: Record<string, number> = {}
  for (const topic of adaptation.topics) weights[topic.topic] = topic.weight
  const reactions = new Map(
    adaptation.reactions.map(record => [record.articleId, record.reaction])
  )

  const scored: NewsArticle[] = raw.articles
    .map(article => {
      const { score, reasons } = articleScore(article, user.interests, weights)
      return {
        ...article,
        score: Math.round(score * 100) / 100,
        reasons,
        reaction: reactions.get(article.id) ?? null,
      }
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') ||
        a.title.localeCompare(b.title, 'ru')
    )

  const articles = diversify(scored, limit)
  const failed = raw.statuses.filter(status => !status.ok)
  const unavailable = articles.length === 0

  let message: string | null = null
  if (unavailable) {
    message =
      'Источники новостей сейчас недоступны. Мы не подменяем их вымышленными новостями — попробуйте обновить страницу позже.'
  } else if (failed.length > 0) {
    const names = failed.map(status => status.name).join(', ')
    message = `Часть источников недоступна (${names}). Показаны сохранённые материалы, если они были.`
  }

  return {
    date,
    generatedAt: new Date().toISOString(),
    articles,
    sources: raw.statuses,
    interests: user.interests,
    adaptation,
    unavailable,
    message,
  }
}

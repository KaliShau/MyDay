import { createHash } from 'node:crypto'
import type {
  NewsAdaptation,
  NewsArticle,
  NewsFeed,
  NewsReaction,
  NewsReactionRecord,
  NewsSourceStatus,
  NewsTopic,
  NewsTopicWeight,
} from '@/entities/news'
import { NEWS_TOPICS } from '@/entities/news'
import { todayDateOnly } from '@/shared/lib/date'
import { getDb } from './db'
import { ApiError } from './http'
import { getUserById } from './users'

const FETCH_TIMEOUT_MS = 8_000
const CACHE_TTL_MS = 10 * 60 * 1000
const MAX_ITEMS_PER_SOURCE = 30
const MAX_PER_SOURCE_IN_FEED = 4
const LIKE_WEIGHT = 1
const DISLIKE_WEIGHT = -0.75
const MAX_TOPIC_WEIGHT = 8

interface NewsSource {
  id: string
  name: string
  url: string
  topics: NewsTopic[]
}

/**
 * Реальные RSS-ленты. Приложение не придумывает новости: если источник
 * недоступен, используется его последняя сохранённая копия либо показывается
 * честное сообщение об ошибке.
 */
const NEWS_SOURCES: NewsSource[] = [
  {
    id: 'lenta',
    name: 'Lenta.ru',
    url: 'https://lenta.ru/rss/news',
    topics: ['мир'],
  },
  {
    id: 'tass',
    name: 'ТАСС',
    url: 'https://tass.ru/rss/v2.xml',
    topics: ['политика'],
  },
  {
    id: 'interfax',
    name: 'Интерфакс',
    url: 'https://www.interfax.ru/rss',
    topics: ['политика'],
  },
  {
    id: 'rbc',
    name: 'РБК',
    url: 'https://rssexport.rbc.ru/rbcnews/news/30/full.rss',
    topics: ['бизнес'],
  },
  {
    id: 'habr',
    name: 'Хабр',
    url: 'https://habr.com/ru/rss/news/?fl=ru',
    topics: ['технологии'],
  },
  {
    id: 'nplus1',
    name: 'N + 1',
    url: 'https://nplus1.ru/rss',
    topics: ['наука'],
  },
  {
    id: 'championat',
    name: 'Чемпионат',
    url: 'https://www.championat.com/rss/news/',
    topics: ['спорт'],
  },
]

const TOPIC_KEYWORDS: Record<NewsTopic, string[]> = {
  технологии: [
    'технолог',
    'нейросет',
    'искусственн',
    'приложен',
    'смартфон',
    'android',
    'apple',
    'google',
    'разработ',
    'программ',
    'сервер',
    'гаджет',
    'интернет',
    'кибер',
    'робот',
    'чип',
    'gpt',
    'openai',
  ],
  наука: [
    'наук',
    'исследован',
    'учён',
    'учен',
    'физик',
    'хими',
    'биолог',
    'астроном',
    'космос',
    'археолог',
    'климат',
    'эксперимент',
    'экспед',
  ],
  бизнес: [
    'бизнес',
    'компани',
    'рынок',
    'банк',
    'эконом',
    'инвест',
    'рубл',
    'доллар',
    'акци',
    'стартап',
    'предпринимат',
    'налог',
    'бюджет',
  ],
  политика: [
    'политик',
    'президент',
    'правительств',
    'госдум',
    'кремл',
    'выбор',
    'закон',
    'министр',
    'партия',
    'санкц',
    'путин',
  ],
  мир: [
    'в мире',
    'сша',
    'европ',
    'украин',
    'китай',
    'трамп',
    'нато',
    'оон',
    'израил',
    'иран',
    'военн',
    'конфликт',
    'беженц',
  ],
  спорт: [
    'спорт',
    'футбол',
    'хокке',
    'матч',
    'чемпион',
    'олимпи',
    'тренер',
    'клуб',
    'теннис',
    'бокс',
    'баскет',
  ],
  культура: [
    'культур',
    'театр',
    'выставк',
    'музе',
    'книг',
    'литератур',
    'фестивал',
    'искусств',
  ],
  кино: [
    'кино',
    'фильм',
    'сериал',
    'актер',
    'актёр',
    'режиссер',
    'режиссёр',
    'оскар',
    'кинопрем',
    'съёмк',
    'съемк',
  ],
  музыка: ['музык', 'альбом', 'песн', 'концерт', 'певц', 'групп', 'рэп', 'рок'],
  путешествия: [
    'путешеств',
    'туризм',
    'турист',
    'отел',
    'авиакомпан',
    'виз',
    'курорт',
    'рейс',
  ],
  здоровье: [
    'здоров',
    'медицин',
    'врач',
    'болезн',
    'лекарств',
    'вакцин',
    'вирус',
    'ожирен',
    'питани',
  ],
  авто: [
    'авто',
    'машин',
    'автомобил',
    'электромоб',
    'водител',
    'дорог',
    'дтп',
    'бензин',
  ],
}

interface RawArticle {
  id: string
  title: string
  summary: string | null
  url: string
  source: string
  sourceId: string
  topics: NewsTopic[]
  publishedAt: string | null
}

interface CachedFeed {
  fetchedAt: number
  articles: RawArticle[]
  statuses: NewsSourceStatus[]
}

declare global {
  var __mydayNewsFeed: CachedFeed | undefined
}

interface ReactionRow {
  user_id: string
  article_id: string
  reaction: NewsReaction
  title: string
  source: string
  url: string
  topics: string
  created_at: string
  updated_at: string
}

interface PreferenceRow {
  weights: string
  updated_at: string
}

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code))
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(parseInt(code, 16))
    )
}

function cleanText(value: string | null): string | null {
  if (!value) return null
  const withoutCdata = value
    .replace(/^<!\[CDATA\[/, '')
    .replace(/\]\]>$/, '')
    .replace(/<[^>]+>/g, ' ')
  const text = decodeEntities(withoutCdata).replace(/\s+/g, ' ').trim()
  return text || null
}

function extractTag(xml: string, names: string[]): string | null {
  for (const name of names) {
    const match = xml.match(
      new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i')
    )
    if (match) return match[1]
  }
  return null
}

function extractAll(xml: string, name: string): string[] {
  const result: string[] = []
  const regex = new RegExp(
    `<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`,
    'gi'
  )
  for (const match of xml.matchAll(regex)) {
    const text = cleanText(match[1])
    if (text) result.push(text)
  }
  return result
}

function inferTopics(text: string, fallback: NewsTopic[]): NewsTopic[] {
  const haystack = text.toLocaleLowerCase('ru-RU')
  const topics = new Set<NewsTopic>(fallback)

  for (const topic of NEWS_TOPICS) {
    if (TOPIC_KEYWORDS[topic].some(keyword => haystack.includes(keyword))) {
      topics.add(topic)
    }
  }

  return [...topics].slice(0, 6)
}

function parsePublishedAt(value: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function parseRssFeed(xml: string, source: NewsSource): RawArticle[] {
  const items = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]
  const articles: RawArticle[] = []

  for (const match of items) {
    const item = match[1]
    const title = cleanText(extractTag(item, ['title']))
    const link = cleanText(extractTag(item, ['link', 'guid']))
    if (!title || !link) continue

    let url: string
    try {
      url = new URL(link, source.url).toString()
    } catch {
      continue
    }

    const summary = cleanText(
      extractTag(item, ['description', 'content:encoded'])
    )
    const categories = extractAll(item, 'category').join(' ')
    const topics = inferTopics(
      `${title} ${summary ?? ''} ${categories}`,
      source.topics
    )

    articles.push({
      id: createHash('sha256').update(url).digest('hex').slice(0, 16),
      title: title.slice(0, 300),
      summary: summary ? summary.slice(0, 320) : null,
      url,
      source: source.name,
      sourceId: source.id,
      topics,
      publishedAt: parsePublishedAt(
        extractTag(item, ['pubDate', 'dc:date', 'published', 'updated'])
      ),
    })

    if (articles.length >= MAX_ITEMS_PER_SOURCE) break
  }

  return articles
}

function readCachedSource(sourceId: string): {
  articles: RawArticle[]
  fetchedAt: string | null
} {
  const row = getDb()
    .prepare('SELECT payload, fetched_at FROM news_cache WHERE source_id = ?')
    .get(sourceId) as unknown as
    | { payload: string; fetched_at: string }
    | undefined

  if (!row) return { articles: [], fetchedAt: null }

  try {
    const parsed: unknown = JSON.parse(row.payload)
    return {
      articles: Array.isArray(parsed) ? (parsed as RawArticle[]) : [],
      fetchedAt: row.fetched_at,
    }
  } catch {
    return { articles: [], fetchedAt: row.fetched_at }
  }
}

function writeCachedSource(
  sourceId: string,
  articles: RawArticle[],
  fetchedAt: string
): void {
  getDb()
    .prepare(
      `INSERT INTO news_cache (source_id, payload, fetched_at)
       VALUES (?, ?, ?)
       ON CONFLICT(source_id) DO UPDATE SET
         payload = excluded.payload,
         fetched_at = excluded.fetched_at`
    )
    .run(sourceId, JSON.stringify(articles), fetchedAt)
}

async function fetchSource(source: NewsSource): Promise<{
  articles: RawArticle[]
  status: NewsSourceStatus
}> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const response = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        accept: 'application/rss+xml, application/xml, text/xml',
        'user-agent': 'MyDay/0.1 (+personal news prototype)',
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const xml = await response.text()
    if (!/<rss\b|<feed\b/i.test(xml)) {
      throw new Error('ответ не похож на RSS')
    }

    const articles = parseRssFeed(xml, source)
    if (articles.length === 0) {
      throw new Error('в ленте нет новостей')
    }

    const fetchedAt = new Date().toISOString()
    writeCachedSource(source.id, articles, fetchedAt)

    return {
      articles,
      status: {
        sourceId: source.id,
        name: source.name,
        ok: true,
        cached: false,
        articleCount: articles.length,
        error: null,
        fetchedAt,
      },
    }
  } catch (error) {
    const cached = readCachedSource(source.id)
    const reason =
      error instanceof DOMException && error.name === 'AbortError'
        ? 'таймаут'
        : error instanceof Error
          ? error.message
          : 'недоступен'

    console.warn(`[news] ${source.name}: ${reason}`)

    return {
      articles: cached.articles,
      status: {
        sourceId: source.id,
        name: source.name,
        ok: false,
        cached: cached.articles.length > 0,
        articleCount: cached.articles.length,
        error: reason,
        fetchedAt: cached.fetchedAt,
      },
    }
  } finally {
    clearTimeout(timeout)
  }
}

async function getRawFeed(): Promise<CachedFeed> {
  const cached = globalThis.__mydayNewsFeed
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached
  }

  const results = await Promise.all(NEWS_SOURCES.map(fetchSource))
  const feed: CachedFeed = {
    fetchedAt: Date.now(),
    articles: results.flatMap(result => result.articles),
    statuses: results.map(result => result.status),
  }

  globalThis.__mydayNewsFeed = feed
  return feed
}

function parseTopicsJson(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

function parseWeights(value: string): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      return {}

    const weights: Record<string, number> = {}
    for (const [topic, weight] of Object.entries(parsed)) {
      if (typeof weight === 'number' && Number.isFinite(weight)) {
        weights[topic] = weight
      }
    }
    return weights
  } catch {
    return {}
  }
}

function listReactionRows(userId: string): ReactionRow[] {
  return getDb()
    .prepare(
      `SELECT * FROM news_reactions
       WHERE user_id = ?
       ORDER BY updated_at DESC`
    )
    .all(userId) as unknown as ReactionRow[]
}

function toReactionRecord(row: ReactionRow): NewsReactionRecord {
  return {
    articleId: row.article_id,
    title: row.title,
    source: row.source,
    url: row.url,
    topics: parseTopicsJson(row.topics),
    reaction: row.reaction,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function getNewsAdaptation(userId: string): NewsAdaptation {
  getUserById(userId)

  const rows = listReactionRows(userId)
  const preference = getDb()
    .prepare(
      'SELECT weights, updated_at FROM news_preferences WHERE user_id = ?'
    )
    .get(userId) as unknown as PreferenceRow | undefined

  const weights = preference ? parseWeights(preference.weights) : {}
  const counts = new Map<string, { likes: number; dislikes: number }>()

  for (const row of rows) {
    for (const topic of parseTopicsJson(row.topics)) {
      const count = counts.get(topic) ?? { likes: 0, dislikes: 0 }
      if (row.reaction === 'like') count.likes++
      else count.dislikes++
      counts.set(topic, count)
    }
  }

  const topics: NewsTopicWeight[] = [...counts.entries()]
    .map(([topic, count]) => ({
      topic,
      weight: weights[topic] ?? 0,
      likes: count.likes,
      dislikes: count.dislikes,
    }))
    .sort(
      (a, b) =>
        Math.abs(b.weight) - Math.abs(a.weight) ||
        b.likes + b.dislikes - (a.likes + a.dislikes)
    )

  return {
    likes: rows.filter(row => row.reaction === 'like').length,
    dislikes: rows.filter(row => row.reaction === 'dislike').length,
    updatedAt: preference?.updated_at ?? null,
    topics,
    reactions: rows.map(toReactionRecord),
  }
}

function recomputePreferences(userId: string): void {
  const rows = listReactionRows(userId)
  const db = getDb()

  if (rows.length === 0) {
    db.prepare('DELETE FROM news_preferences WHERE user_id = ?').run(userId)
    return
  }

  const weights: Record<string, number> = {}

  for (const row of rows) {
    for (const topic of parseTopicsJson(row.topics)) {
      const delta = row.reaction === 'like' ? LIKE_WEIGHT : DISLIKE_WEIGHT
      const next = (weights[topic] ?? 0) + delta
      weights[topic] =
        Math.round(
          Math.max(-MAX_TOPIC_WEIGHT, Math.min(MAX_TOPIC_WEIGHT, next)) * 100
        ) / 100
    }
  }

  db.prepare(
    `INSERT INTO news_preferences (user_id, weights, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       weights = excluded.weights,
       updated_at = excluded.updated_at`
  ).run(userId, JSON.stringify(weights), new Date().toISOString())
}

export interface SaveNewsReactionInput {
  articleId: string
  reaction: NewsReaction
  title: string
  source: string
  url: string
  topics: NewsTopic[]
}

export function saveNewsReaction(
  userId: string,
  input: SaveNewsReactionInput
): { articleId: string; reaction: NewsReaction; adaptation: NewsAdaptation } {
  getUserById(userId)
  const now = new Date().toISOString()

  getDb()
    .prepare(
      `INSERT INTO news_reactions
        (user_id, article_id, reaction, title, source, url, topics,
         created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, article_id) DO UPDATE SET
         reaction = excluded.reaction,
         title = excluded.title,
         source = excluded.source,
         url = excluded.url,
         topics = excluded.topics,
         updated_at = excluded.updated_at`
    )
    .run(
      userId,
      input.articleId,
      input.reaction,
      input.title,
      input.source,
      input.url,
      JSON.stringify(input.topics),
      now,
      now
    )

  recomputePreferences(userId)

  return {
    articleId: input.articleId,
    reaction: input.reaction,
    adaptation: getNewsAdaptation(userId),
  }
}

export function deleteNewsReaction(
  userId: string,
  articleId: string
): NewsAdaptation {
  getUserById(userId)
  getDb()
    .prepare('DELETE FROM news_reactions WHERE user_id = ? AND article_id = ?')
    .run(userId, articleId)
  recomputePreferences(userId)
  return getNewsAdaptation(userId)
}

export function resetNewsAdaptation(userId: string): NewsAdaptation {
  getUserById(userId)
  const db = getDb()
  db.prepare('DELETE FROM news_reactions WHERE user_id = ?').run(userId)
  db.prepare('DELETE FROM news_preferences WHERE user_id = ?').run(userId)
  return getNewsAdaptation(userId)
}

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
      !NEWS_TOPICS.includes(normalized as NewsTopic) &&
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

  // Если после ограничения осталось место — добираем по общему рейтингу.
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

  const scored: NewsArticle[] = raw.articles.map(article => {
    const { score, reasons } = articleScore(article, user.interests, weights)
    return {
      ...article,
      score: Math.round(score * 100) / 100,
      reasons,
      reaction: reactions.get(article.id) ?? null,
    }
  })

  scored.sort(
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

export function requireArticleId(value: string): string {
  if (!/^[0-9a-f]{16}$/.test(value)) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Некорректный идентификатор новости',
      { field: 'articleId' }
    )
  }
  return value
}

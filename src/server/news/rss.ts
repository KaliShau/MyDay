import { createHash } from 'node:crypto'
import type { NewsSourceStatus, NewsTopic } from '@/entities/news'
import { NEWS_TOPICS } from '@/entities/news'
import { getDb } from '../db'
import { CACHE_TTL_MS, FETCH_TIMEOUT_MS, MAX_ITEMS_PER_SOURCE, NEWS_SOURCES, TOPIC_KEYWORDS, type NewsSource } from './sources'

export interface RawArticle {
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

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
}

function cleanText(value: string | null): string | null {
  if (!value) return null
  const text = decodeEntities(value.replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
  return text || null
}

function extractTag(xml: string, names: string[]): string | null {
  for (const name of names) {
    const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i'))
    if (match) return match[1]
  }
  return null
}

function extractAll(xml: string, name: string): string[] {
  const result: string[] = []
  const regex = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'gi')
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
    if (TOPIC_KEYWORDS[topic].some(keyword => haystack.includes(keyword))) topics.add(topic)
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

    const summary = cleanText(extractTag(item, ['description', 'content:encoded']))
    const categories = extractAll(item, 'category').join(' ')
    const topics = inferTopics(`${title} ${summary ?? ''} ${categories}`, source.topics)

    articles.push({
      id: createHash('sha256').update(url).digest('hex').slice(0, 16),
      title: title.slice(0, 300),
      summary: summary ? summary.slice(0, 320) : null,
      url,
      source: source.name,
      sourceId: source.id,
      topics,
      publishedAt: parsePublishedAt(extractTag(item, ['pubDate', 'dc:date', 'published', 'updated'])),
    })

    if (articles.length >= MAX_ITEMS_PER_SOURCE) break
  }

  return articles
}

function readCachedSource(sourceId: string): { articles: RawArticle[]; fetchedAt: string | null } {
  const row = getDb()
    .prepare('SELECT payload, fetched_at FROM news_cache WHERE source_id = ?')
    .get(sourceId) as unknown as { payload: string; fetched_at: string } | undefined
  if (!row) return { articles: [], fetchedAt: null }
  try {
    const parsed: unknown = JSON.parse(row.payload)
    return { articles: Array.isArray(parsed) ? (parsed as RawArticle[]) : [], fetchedAt: row.fetched_at }
  } catch {
    return { articles: [], fetchedAt: row.fetched_at }
  }
}

function writeCachedSource(sourceId: string, articles: RawArticle[], fetchedAt: string): void {
  getDb()
    .prepare(
      `INSERT INTO news_cache (source_id, payload, fetched_at)
       VALUES (?, ?, ?)
       ON CONFLICT(source_id) DO UPDATE SET payload = excluded.payload, fetched_at = excluded.fetched_at`
    )
    .run(sourceId, JSON.stringify(articles), fetchedAt)
}

async function fetchSource(source: NewsSource): Promise<{ articles: RawArticle[]; status: NewsSourceStatus }> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const response = await fetch(source.url, {
      signal: controller.signal,
      headers: { accept: 'application/rss+xml, application/xml, text/xml', 'user-agent': 'MyDay/0.1 (+personal news prototype)' },
      cache: 'no-store',
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const xml = await response.text()
    if (!/<rss\b|<feed\b/i.test(xml)) throw new Error('ответ не похож на RSS')

    const articles = parseRssFeed(xml, source)
    if (articles.length === 0) throw new Error('в ленте нет новостей')

    const fetchedAt = new Date().toISOString()
    writeCachedSource(source.id, articles, fetchedAt)

    return {
      articles,
      status: { sourceId: source.id, name: source.name, ok: true, cached: false, articleCount: articles.length, error: null, fetchedAt },
    }
  } catch (error) {
    const cached = readCachedSource(source.id)
    const reason = error instanceof DOMException && error.name === 'AbortError' ? 'таймаут' : error instanceof Error ? error.message : 'недоступен'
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

export async function getRawFeed(): Promise<CachedFeed> {
  const cached = globalThis.__mydayNewsFeed
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) return cached

  const results = await Promise.all(NEWS_SOURCES.map(fetchSource))
  const feed: CachedFeed = {
    fetchedAt: Date.now(),
    articles: results.flatMap(result => result.articles),
    statuses: results.map(result => result.status),
  }
  globalThis.__mydayNewsFeed = feed
  return feed
}

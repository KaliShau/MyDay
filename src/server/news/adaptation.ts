import type { NewsAdaptation, NewsReaction, NewsReactionRecord, NewsTopic, NewsTopicWeight } from '@/entities/news'
import { getDb } from '../db'
import { getUserById } from '../users'
import { DISLIKE_WEIGHT, LIKE_WEIGHT, MAX_TOPIC_WEIGHT } from './sources'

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

function parseTopicsJson(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function parseWeights(value: string): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const weights: Record<string, number> = {}
    for (const [topic, weight] of Object.entries(parsed)) {
      if (typeof weight === 'number' && Number.isFinite(weight)) weights[topic] = weight
    }
    return weights
  } catch {
    return {}
  }
}

function listReactionRows(userId: string): ReactionRow[] {
  return getDb()
    .prepare('SELECT * FROM news_reactions WHERE user_id = ? ORDER BY updated_at DESC')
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
    .prepare('SELECT weights, updated_at FROM news_preferences WHERE user_id = ?')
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
    .map(([topic, count]) => ({ topic, weight: weights[topic] ?? 0, likes: count.likes, dislikes: count.dislikes }))
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight) || b.likes + b.dislikes - (a.likes + a.dislikes))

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
      weights[topic] = Math.round(Math.max(-MAX_TOPIC_WEIGHT, Math.min(MAX_TOPIC_WEIGHT, next)) * 100) / 100
    }
  }

  db.prepare(
    `INSERT INTO news_preferences (user_id, weights, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET weights = excluded.weights, updated_at = excluded.updated_at`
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
      `INSERT INTO news_reactions (user_id, article_id, reaction, title, source, url, topics, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, article_id) DO UPDATE SET
         reaction = excluded.reaction, title = excluded.title, source = excluded.source,
         url = excluded.url, topics = excluded.topics, updated_at = excluded.updated_at`
    )
    .run(userId, input.articleId, input.reaction, input.title, input.source, input.url, JSON.stringify(input.topics), now, now)

  recomputePreferences(userId)
  return { articleId: input.articleId, reaction: input.reaction, adaptation: getNewsAdaptation(userId) }
}

export function deleteNewsReaction(userId: string, articleId: string): NewsAdaptation {
  getUserById(userId)
  getDb().prepare('DELETE FROM news_reactions WHERE user_id = ? AND article_id = ?').run(userId, articleId)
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

import type { TarotDraw } from '@/entities/extras'
import { getDb } from '../db'
import { getUserById } from '../users'
import { TAROT_CARDS, TAROT_RULE } from './constants'

interface TarotRow {
  date: string
  card_key: string
  reversed: number
  created_at: string
}

function hashString(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function pick<T>(items: T[], value: string): T {
  return items[hashString(value) % items.length]
}

export function getTarotDraw(userId: string, date: string): TarotDraw | null {
  const row = getDb()
    .prepare('SELECT date, card_key, reversed, created_at FROM tarot_draws WHERE user_id = ? AND date = ?')
    .get(userId, date) as unknown as TarotRow | undefined

  if (!row) return null
  const card = TAROT_CARDS.find(item => item.key === row.card_key)
  if (!card) return null

  const reversed = row.reversed === 1
  return {
    date: row.date,
    card,
    reversed,
    meaning: reversed ? card.reversed : card.upright,
    drawnAt: row.created_at,
    rule: TAROT_RULE,
  }
}

export function drawTarot(userId: string, date: string): TarotDraw {
  getUserById(userId)
  const existing = getTarotDraw(userId, date)
  if (existing) return existing

  const card = pick(TAROT_CARDS, `${userId}:${date}:tarot`)
  const reversed = hashString(`${userId}:${date}:${card.key}:reversed`) % 2 === 1

  getDb()
    .prepare(
      `INSERT INTO tarot_draws (user_id, date, card_key, reversed, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, date) DO NOTHING`
    )
    .run(userId, date, card.key, reversed ? 1 : 0, new Date().toISOString())

  const saved = getTarotDraw(userId, date)
  if (!saved) throw new Error('Не удалось сохранить карту Таро')
  return saved
}

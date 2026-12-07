import { randomInt } from 'node:crypto'
import type { DiceHistory, DiceRoll } from '@/entities/extras'
import { getDb } from '../db'
import { getUserById } from '../users'
import { DICE_RULE } from './constants'

interface DiceRow {
  id: string
  date: string
  value: number
  created_at: string
}

export function getDiceHistory(userId: string, date: string): DiceHistory {
  const rows = getDb()
    .prepare(
      `SELECT id, date, value, created_at FROM dice_rolls
       WHERE user_id = ? AND date = ?
       ORDER BY created_at DESC
       LIMIT 20`
    )
    .all(userId, date) as unknown as DiceRow[]

  return {
    date,
    rolls: rows.map(row => ({
      id: row.id,
      date: row.date,
      value: row.value,
      createdAt: row.created_at,
    })),
    rule: DICE_RULE,
  }
}

export function rollDice(userId: string, date: string): DiceRoll {
  getUserById(userId)
  const roll: DiceRoll = {
    id: crypto.randomUUID(),
    date,
    value: randomInt(1, 7),
    createdAt: new Date().toISOString(),
  }

  getDb()
    .prepare('INSERT INTO dice_rolls (id, user_id, date, value, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(roll.id, userId, roll.date, roll.value, roll.createdAt)

  return roll
}

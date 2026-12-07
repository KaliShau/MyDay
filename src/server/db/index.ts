import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { MIGRATIONS } from './migrations.ts'

const DEFAULT_DB_PATH = join(process.cwd(), 'data', 'myday.db')

declare global {
  var __mydayDb: DatabaseSync | undefined
}

function migrate(db: DatabaseSync) {
  const row = db.prepare('PRAGMA user_version').get()
  const currentVersion = Number(row?.user_version ?? 0)

  for (let version = currentVersion; version < MIGRATIONS.length; version++) {
    db.exec('BEGIN IMMEDIATE')
    try {
      db.exec(MIGRATIONS[version])
      db.exec(`PRAGMA user_version = ${version + 1}`)
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
}

/**
 * Ленивое подключение к SQLite. В dev-режиме Next перезагружает модули,
 * поэтому соединение кэшируется в globalThis.
 */
export function getDb(): DatabaseSync {
  if (globalThis.__mydayDb) return globalThis.__mydayDb

  const dbPath = process.env.MYDAY_DB_PATH || DEFAULT_DB_PATH
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true })
  }

  const db = new DatabaseSync(dbPath)
  db.exec('PRAGMA journal_mode = WAL')
  db.exec('PRAGMA foreign_keys = ON')
  db.exec('PRAGMA busy_timeout = 5000')
  migrate(db)

  globalThis.__mydayDb = db
  return db
}

/** Выполняет несколько запросов атомарно. */
export function inTransaction<T>(fn: () => T): T {
  const db = getDb()
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Error && /UNIQUE constraint failed/i.test(error.message)
  )
}

import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const DEFAULT_DB_PATH = join(process.cwd(), 'data', 'myday.db')

/**
 * Одна миграция = одна версия схемы. PRAGMA user_version хранит
 * применённую версию, поэтому схема обновляется без потери данных.
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE users (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT UNIQUE,
    birth_date  TEXT NOT NULL,
    timezone    TEXT NOT NULL DEFAULT 'UTC',
    locale      TEXT NOT NULL DEFAULT 'ru-RU',
    interests   TEXT NOT NULL DEFAULT '[]',
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL
  );

  CREATE TABLE habits (
    id            TEXT PRIMARY KEY,
    user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title         TEXT NOT NULL,
    description   TEXT,
    color         TEXT NOT NULL DEFAULT '#6366f1',
    icon          TEXT,
    days_of_week  TEXT NOT NULL DEFAULT '[0,1,2,3,4,5,6]',
    archived_at   TEXT,
    created_at    TEXT NOT NULL,
    updated_at    TEXT NOT NULL
  );

  CREATE INDEX habits_user_id_idx ON habits(user_id);
  CREATE INDEX habits_user_archived_idx ON habits(user_id, archived_at);

  CREATE TABLE habit_checkins (
    id          TEXT PRIMARY KEY,
    habit_id    TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date        TEXT NOT NULL,
    completed   INTEGER NOT NULL DEFAULT 1,
    note        TEXT,
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL,
    UNIQUE(habit_id, date)
  );

  CREATE INDEX habit_checkins_habit_date_idx ON habit_checkins(habit_id, date);
  CREATE INDEX habit_checkins_user_date_idx ON habit_checkins(user_id, date);

  CREATE TABLE calendar_events (
    id           TEXT PRIMARY KEY,
    user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title        TEXT NOT NULL,
    description  TEXT,
    location     TEXT,
    date         TEXT NOT NULL,
    start_time   TEXT,
    end_time     TEXT,
    all_day      INTEGER NOT NULL DEFAULT 0,
    color        TEXT,
    created_at   TEXT NOT NULL,
    updated_at   TEXT NOT NULL
  );

  CREATE INDEX calendar_events_user_date_idx ON calendar_events(user_id, date);
  `,
  `
  ALTER TABLE users ADD COLUMN password_hash TEXT;

  CREATE TABLE sessions (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at  TEXT NOT NULL,
    created_at  TEXT NOT NULL
  );

  CREATE INDEX sessions_user_id_idx ON sessions(user_id);
  CREATE INDEX sessions_expires_at_idx ON sessions(expires_at);
  `,
  `
  CREATE TABLE news_reactions (
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    article_id  TEXT NOT NULL,
    reaction    TEXT NOT NULL CHECK (reaction IN ('like', 'dislike')),
    title       TEXT NOT NULL,
    source      TEXT NOT NULL,
    url         TEXT NOT NULL,
    topics      TEXT NOT NULL DEFAULT '[]',
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL,
    PRIMARY KEY (user_id, article_id)
  );

  CREATE INDEX news_reactions_user_idx ON news_reactions(user_id);

  CREATE TABLE news_preferences (
    user_id     TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    weights     TEXT NOT NULL DEFAULT '{}',
    updated_at  TEXT NOT NULL
  );

  CREATE TABLE news_cache (
    source_id   TEXT PRIMARY KEY,
    payload     TEXT NOT NULL,
    fetched_at  TEXT NOT NULL
  );

  CREATE TABLE tarot_draws (
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date        TEXT NOT NULL,
    card_key    TEXT NOT NULL,
    reversed    INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL,
    PRIMARY KEY (user_id, date)
  );

  CREATE TABLE dice_rolls (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date        TEXT NOT NULL,
    value       INTEGER NOT NULL CHECK (value BETWEEN 1 AND 6),
    created_at  TEXT NOT NULL
  );

  CREATE INDEX dice_rolls_user_date_idx ON dice_rolls(user_id, date);
  `,
]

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
    error instanceof Error &&
    /UNIQUE constraint failed/i.test(error.message)
  )
}

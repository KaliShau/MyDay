import { createHash, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import type { UserProfile } from '@/entities/user'
import { getDb } from './db'
import { ApiError } from './http'
import { getUserById } from './users'

export const SESSION_COOKIE = 'myday_session'
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

interface SessionRow {
  user_id: string
  expires_at: string
}

export interface SessionCookieOptions {
  httpOnly: true
  sameSite: 'lax'
  secure: boolean
  path: '/'
  expires: Date
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function createSession(userId: string): {
  token: string
  expiresAt: string
} {
  const db = getDb()
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString()
  const token = randomBytes(32).toString('base64url')

  // Заодно чистим просроченные сессии.
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now.toISOString())
  db.prepare(
    'INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(hashToken(token), userId, expiresAt, now.toISOString())

  return { token, expiresAt }
}

export function getSessionCookieOptions(
  expiresAt: string
): SessionCookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(expiresAt),
  }
}

export function getSessionUserIdFromToken(token: string): string | null {
  const db = getDb()
  const row = db
    .prepare('SELECT user_id, expires_at FROM sessions WHERE id = ?')
    .get(hashToken(token)) as unknown as SessionRow | undefined

  if (!row) return null

  if (row.expires_at <= new Date().toISOString()) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(hashToken(token))
    return null
  }

  return row.user_id
}

export function getSessionUserIdFromRequest(
  request: NextRequest
): string | null {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  return token ? getSessionUserIdFromToken(token) : null
}

export function deleteSession(token: string): void {
  getDb().prepare('DELETE FROM sessions WHERE id = ?').run(hashToken(token))
}

/** Текущий пользователь по cookie. Для Server Components и Route Handlers. */
export async function getCurrentUser(): Promise<UserProfile | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null

  const userId = getSessionUserIdFromToken(token)
  if (!userId) return null

  try {
    return getUserById(userId)
  } catch {
    return null
  }
}

export async function startSession(userId: string): Promise<void> {
  const session = createSession(userId)
  const store = await cookies()
  store.set(
    SESSION_COOKIE,
    session.token,
    getSessionCookieOptions(session.expiresAt)
  )
}

export async function clearSession(): Promise<void> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) deleteSession(token)
  store.delete(SESSION_COOKIE)
}

export async function requireCurrentUser(): Promise<UserProfile> {
  const user = await getCurrentUser()
  if (!user) {
    throw new ApiError(
      401,
      'UNAUTHORIZED',
      'Нужно войти в аккаунт по email'
    )
  }
  return user
}

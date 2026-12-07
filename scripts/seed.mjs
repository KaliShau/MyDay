/**
 * Демо-данные для локальной проверки backend.
 * Запуск: pnpm db:seed
 *
 * Скрипт идемпотентен: если в базе уже есть пользователи, ничего не меняет.
 */
import { getDb, inTransaction } from '../src/server/db/index.ts'
import { hashPassword } from '../src/server/password.ts'

const DEMO_EMAIL = 'demo@myday.local'
const DEMO_PASSWORD = 'demo12345'

const db = getDb()
const demoHash = await hashPassword(DEMO_PASSWORD)

const demo = db
  .prepare('SELECT id, password_hash FROM users WHERE email = ?')
  .get(DEMO_EMAIL)

if (demo) {
  if (!demo.password_hash) {
    db.prepare(
      'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?'
    ).run(demoHash, new Date().toISOString(), demo.id)
    console.log(
      `Демо-аккаунту назначен пароль «${DEMO_PASSWORD}». Вход: ${DEMO_EMAIL}`
    )
  } else {
    console.log('Демо-пользователь уже существует — seed пропущен.')
  }
  process.exit(0)
}

const existing = db.prepare('SELECT COUNT(*) AS count FROM users').get()
if (Number(existing.count) > 0) {
  console.log('База уже содержит других пользователей — seed пропущен.')
  process.exit(0)
}

const now = new Date()
const toDate = date => date.toISOString().slice(0, 10)
const today = toDate(now)
const tomorrow = toDate(new Date(now.getTime() + 24 * 60 * 60 * 1000))
const yesterday = toDate(new Date(now.getTime() - 24 * 60 * 60 * 1000))

inTransaction(() => {
  const userId = crypto.randomUUID()
  const createdAt = now.toISOString()

  db.prepare(
    `INSERT INTO users
      (id, name, email, birth_date, timezone, locale, interests,
       password_hash, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    'Анна',
    DEMO_EMAIL,
    '1994-07-14',
    'Europe/Moscow',
    'ru-RU',
    JSON.stringify(['технологии', 'наука', 'кино', 'путешествия']),
    demoHash,
    createdAt,
    createdAt
  )

  const makeHabit = (title, description, color, icon, days) => {
    const id = crypto.randomUUID()
    db.prepare(
      `INSERT INTO habits
        (id, user_id, title, description, color, icon, days_of_week, archived_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
    ).run(
      id,
      userId,
      title,
      description,
      color,
      icon,
      JSON.stringify(days),
      createdAt,
      createdAt
    )
    return id
  }

  const morning = makeHabit(
    'Утренняя зарядка',
    '15 минут разминки до завтрака',
    '#22c55e',
    '🏃',
    [1, 2, 3, 4, 5, 6, 0]
  )
  makeHabit(
    'Чтение 20 минут',
    'Художественная литература или нон-фикшн',
    '#6366f1',
    '📚',
    [1, 2, 3, 4, 5, 6, 0]
  )
  makeHabit(
    'Практика английского',
    'Один урок или 15 минут аудирования',
    '#f59e0b',
    '🇬🇧',
    [1, 3, 5]
  )

  db.prepare(
    `INSERT INTO habit_checkins
      (id, habit_id, user_id, date, completed, note, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    morning,
    userId,
    yesterday,
    'Сделала зарядку',
    createdAt,
    createdAt
  )

  const makeEvent = (title, date, startTime, endTime, allDay, location) => {
    db.prepare(
      `INSERT INTO calendar_events
        (id, user_id, title, description, location, date, start_time, end_time,
         all_day, color, created_at, updated_at)
       VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      userId,
      title,
      location,
      date,
      startTime,
      endTime,
      allDay ? 1 : 0,
      '#38bdf8',
      createdAt,
      createdAt
    )
  }

  makeEvent('Планёрка команды', today, '10:00', '10:30', false, 'Онлайн')
  makeEvent('Вечерняя прогулка', today, null, null, true, null)
  makeEvent('Встреча с друзьями', tomorrow, '19:00', '21:00', false, 'Кафе')

  console.log(`Демо-данные созданы. Пользователь: ${userId}`)
})

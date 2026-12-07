/**
 * Интеграционная проверка REST API и авторизации.
 *
 * Предварительно:
 *   pnpm db:seed
 *   pnpm dev
 *
 * Запуск:
 *   pnpm test:api
 *   API_BASE_URL=http://localhost:3100 pnpm test:api
 */
const base = process.env.API_BASE_URL || 'http://localhost:3000'
const DEMO_EMAIL = 'demo@myday.local'
const DEMO_PASSWORD = 'demo12345'
let passed = 0

function assert(condition, message) {
  if (!condition) throw new Error(`FAIL: ${message}`)
  passed++
  console.log(`ok ${passed} - ${message}`)
}

async function api(method, path, options = {}) {
  const { body, cookie } = options
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...(cookie ? { cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  const setCookie = response.headers.getSetCookie?.() ?? []
  const nextCookie = setCookie
    .map(item => item.split(';')[0])
    .filter(Boolean)
    .join('; ')

  return {
    status: response.status,
    data: text ? JSON.parse(text) : null,
    cookie: nextCookie,
  }
}

const today = new Date().toISOString().slice(0, 10)

const health = await api('GET', '/api/health')
assert(
  health.status === 200 && health.data.data.status === 'ok',
  'health отвечает ok'
)

const unauthorized = await api('GET', '/api/habits')
assert(
  unauthorized.status === 401 &&
    unauthorized.data.error.code === 'UNAUTHORIZED',
  'без сессии данные недоступны'
)

const wrongPassword = await api('POST', '/api/auth/login', {
  body: { email: DEMO_EMAIL, password: 'wrong-password' },
})
assert(
  wrongPassword.status === 401 &&
    wrongPassword.data.error.code === 'INVALID_CREDENTIALS',
  'неверный пароль отклоняется'
)

const login = await api('POST', '/api/auth/login', {
  body: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
})
assert(login.status === 200 && login.cookie.includes('myday_session='), 'вход по email создаёт сессию')
const demoCookie = login.cookie

const me = await api('GET', '/api/auth/me', { cookie: demoCookie })
assert(
  me.status === 200 && me.data.data.email === DEMO_EMAIL,
  'текущий пользователь определяется по cookie'
)

const users = await api('GET', '/api/users', { cookie: demoCookie })
assert(
  users.status === 200 &&
    users.data.data.length === 1 &&
    users.data.data[0].email === DEMO_EMAIL,
  'список профилей ограничен текущим пользователем'
)

const habits = await api('GET', '/api/habits', { cookie: demoCookie })
assert(
  habits.status === 200 && habits.data.data.length === 3,
  'seed-привычки доступны после входа'
)

const createdHabit = await api('POST', '/api/habits', {
  cookie: demoCookie,
  body: {
    title: 'Медитация',
    description: '10 минут',
    daysOfWeek: [1, 2, 3, 4, 5],
    color: '#8b5cf6',
    icon: '🧘',
  },
})
assert(createdHabit.status === 201, 'привычка создаётся (201)')
const habitId = createdHabit.data.data.id

const invalidHabit = await api('POST', '/api/habits', {
  cookie: demoCookie,
  body: { title: '   ' },
})
assert(
  invalidHabit.status === 400 &&
    invalidHabit.data.error.code === 'VALIDATION_ERROR',
  'пустое название отклоняется'
)

const checkin = await api('PUT', `/api/habits/${habitId}/checkins/${today}`, {
  cookie: demoCookie,
  body: { completed: true, note: 'Утро' },
})
assert(
  checkin.status === 200 && checkin.data.data.completed === true,
  'отметка за выбранный день сохраняется'
)

const secondCheckin = await api(
  'PUT',
  `/api/habits/${habitId}/checkins/${today}`,
  { cookie: demoCookie, body: { completed: false } }
)
assert(
  secondCheckin.status === 200 &&
    secondCheckin.data.data.completed === false &&
    secondCheckin.data.data.id === checkin.data.data.id,
  'повторная отметка обновляет, а не дублирует'
)

const history = await api(
  'GET',
  `/api/habits/${habitId}/checkins?from=${today}&to=${today}`,
  { cookie: demoCookie }
)
assert(
  history.status === 200 && history.data.data.length === 1,
  'история фильтруется по дате'
)

const invalidDate = await api(
  'PUT',
  `/api/habits/${habitId}/checkins/2026-02-30`,
  { cookie: demoCookie, body: { completed: true } }
)
assert(invalidDate.status === 400, 'несуществующая дата отклоняется')

const day = await api('GET', `/api/calendar/day?date=${today}`, {
  cookie: demoCookie,
})
assert(day.status === 200 && day.data.data.date === today, 'денная сводка возвращается')
const dayHabit = day.data.data.habits.find(item => item.habit.id === habitId)
assert(
  dayHabit && dayHabit.checkin && dayHabit.checkin.completed === false,
  'в дне видна отметка выбранной даты'
)

const createdEvent = await api('POST', '/api/calendar/events', {
  cookie: demoCookie,
  body: {
    title: 'Тестовая встреча',
    date: today,
    startTime: '12:00',
    endTime: '13:00',
    location: 'Онлайн',
  },
})
assert(createdEvent.status === 201, 'событие создаётся')
const eventId = createdEvent.data.data.id

const badEvent = await api('POST', '/api/calendar/events', {
  cookie: demoCookie,
  body: {
    title: 'Плохое время',
    date: today,
    startTime: '15:00',
    endTime: '14:00',
  },
})
assert(badEvent.status === 400, 'время окончания раньше начала отклоняется')

const patchedEvent = await api('PATCH', `/api/calendar/events/${eventId}`, {
  cookie: demoCookie,
  body: { allDay: true },
})
assert(
  patchedEvent.status === 200 && patchedEvent.data.data.allDay === true,
  'перевод в all-day очищает время'
)

const deletedEvent = await api('DELETE', `/api/calendar/events/${eventId}`, {
  cookie: demoCookie,
})
assert(deletedEvent.status === 204, 'событие удаляется (204)')

const stamp = Date.now()
const tempEmail = `temp-${stamp}@example.com`
const tempUser = await api('POST', '/api/auth/register', {
  body: {
    name: 'Временный',
    email: tempEmail,
    password: 'temp12345',
    birthDate: '2000-01-01',
    interests: ['спорт', 'Спорт', 'наука'],
  },
})
assert(tempUser.status === 201 && tempUser.cookie.includes('myday_session='), 'регистрация создаёт профиль и сессию')
assert(
  tempUser.data.data.age === 26 &&
    tempUser.data.data.zodiac.key === 'capricorn',
  'возраст/зодиак рассчитываются'
)
assert(
  tempUser.data.data.interests.length === 2,
  'интересы дедуплицируются'
)
const tempId = tempUser.data.data.id
const tempCookie = tempUser.cookie

const duplicate = await api('POST', '/api/auth/register', {
  body: {
    name: 'Дубль',
    email: tempEmail,
    password: 'temp12345',
    birthDate: '2000-01-01',
  },
})
assert(
  duplicate.status === 409 && duplicate.data.error.code === 'EMAIL_TAKEN',
  'повторная регистрация email возвращает 409'
)

const tempHabit = await api('POST', '/api/habits', {
  cookie: tempCookie,
  body: { title: 'Привычка второго профиля' },
})
assert(tempHabit.status === 201, 'второй профиль создаёт свою привычку')

const demoHabitsAgain = await api('GET', '/api/habits', {
  cookie: demoCookie,
})
assert(
  !demoHabitsAgain.data.data.some(item => item.id === tempHabit.data.data.id),
  'привычки изолированы между пользователями'
)

const forbidden = await api('GET', `/api/users/${tempId}`, {
  cookie: demoCookie,
})
assert(
  forbidden.status === 403 && forbidden.data.error.code === 'FORBIDDEN',
  'чужой профиль недоступен (403)'
)

const patchedUser = await api('PATCH', `/api/users/${tempId}`, {
  cookie: tempCookie,
  body: { interests: ['кино', 'музыка'] },
})
assert(
  patchedUser.status === 200 &&
    patchedUser.data.data.interests.join(',') === 'кино,музыка',
  'свои интересы обновляются'
)

const futureBirth = await api('PATCH', `/api/users/${tempId}`, {
  cookie: tempCookie,
  body: { birthDate: '2030-01-01' },
})
assert(futureBirth.status === 400, 'будущая дата рождения отклоняется')

const logout = await api('POST', '/api/auth/logout', { cookie: tempCookie })
assert(logout.status === 204, 'выход удаляет сессию')

const afterLogout = await api('GET', '/api/auth/me', { cookie: tempCookie })
assert(afterLogout.status === 401, 'после выхода cookie больше не действует')

const deleteTemp = await api('DELETE', `/api/users/${tempId}`, {
  cookie: demoCookie,
})
assert(deleteTemp.status === 403, 'нельзя удалить чужой профиль')

const relogin = await api('POST', '/api/auth/login', {
  body: { email: tempEmail, password: 'temp12345' },
})
assert(relogin.status === 200, 'повторный вход после выхода работает')

const deletedUser = await api('DELETE', `/api/users/${tempId}`, {
  cookie: relogin.cookie,
})
assert(deletedUser.status === 204, 'свой профиль удаляется')

const deletedHabit = await api('DELETE', `/api/habits/${habitId}`, {
  cookie: demoCookie,
})
assert(deletedHabit.status === 204, 'привычка удаляется')

console.log(`\nВсе проверки пройдены: ${passed}`)

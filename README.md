# MyDay — личный кабинет с привычками и календарём

Тестовое задание на Next.js: личный кабинет с авторизацией по email,
привычками и календарём. Интерфейс собран по архитектуре
**Feature-Sliced Design**, backend — Route Handlers и SQLite.

## Стек

- Next.js 16.5 (App Router, React 19, TypeScript)
- Tailwind CSS 4
- SQLite через встроенный `node:sqlite` — без внешней БД и платных сервисов
- `scrypt` для паролей, HttpOnly-cookie для сессий
- Данные хранятся в `data/myday.db` (файл создаётся автоматически)

Требуется Node.js 24+ (используется `node:sqlite`; проверено на Node 26).

## Запуск

```bash
pnpm install
pnpm db:seed       # демо-профиль, привычки и события
pnpm dev           # http://localhost:3000
```

Демо-доступ:

```text
email:    demo@myday.local
password: demo12345
```

`pnpm db:seed` идемпотентен: он создаёт демо-данные, если базы ещё нет, или
назначает пароль уже существующему демо-пользователю.

Проверка:

```bash
pnpm typecheck
pnpm lint
pnpm test:api      # нужен запущенный pnpm dev
API_BASE_URL=http://localhost:3100 pnpm test:api
```

Smoke-тест проверяет регистрацию, вход/выход, cookie-сессию, изоляцию данных
между пользователями, привязку отметок к дате и валидацию.

Если нужен другой путь к базе:

```bash
MYDAY_DB_PATH=/tmp/myday.db pnpm dev
```

## Что уже есть в интерфейсе

- Вход и регистрация по email с сохранением сессии между перезагрузками.
- Личный кабинет `/` с приветствием, датой и прогрессом дня.
- Навигация по дням (`?date=YYYY-MM-DD`) — отметки привычек и события
  показываются именно за выбранный день.
- Привычки: создание, расписание по дням недели, отметка/снятие отметки.
- Календарь: создание и удаление событий выбранного дня.
- Профиль: возраст, знак зодиака, интересы и их редактирование.
- Плитки-заглушки для новостей, гороскопа, Таро и кубика.
- Адаптивная сетка, тёмная тема, состояния загрузки и ошибки.

## Авторизация

- Пароль хешируется `scrypt` (`src/server/password.ts`), соль хранится вместе
  с хешем; открытый пароль нигде не сохраняется.
- При входе создаётся случайный токен сессии. В БД лежит только его SHA-256,
  клиенту токен отдаётся в cookie `myday_session`.
- Cookie: `HttpOnly`, `SameSite=Lax`, `Secure` в production, срок 30 дней.
- Все пользовательские API требуют сессию. Явный `userId` разрешён только
  если совпадает с текущей сессией, иначе `403 FORBIDDEN`.

Публичные эндпоинты: `/api/health`, `/api/auth/register`, `/api/auth/login`.
Остальные возвращают `401 UNAUTHORIZED` без действующей cookie.

`src/proxy.ts` до рендера редиректит `/` на `/login`, если cookie нет;
действительность сессии проверяется уже в Server Component.

## API

Все ответы — JSON вида `{ "data": ... }`, ошибки — `{ "error": { "code", "message", "details?" } }`.
Ответы с пользовательскими данными отдаются с `Cache-Control: no-store`.

### Авторизация

| Метод | Путь | Назначение |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Создать профиль и сессию |
| `POST` | `/api/auth/login` | Войти по email и паролю |
| `POST` | `/api/auth/logout` | Выйти и удалить сессию |
| `GET` | `/api/auth/me` | Текущий пользователь по cookie |

```bash
curl -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"demo@myday.local","password":"demo12345"}'

curl -b cookies.txt http://localhost:3000/api/auth/me
```

Регистрация принимает `name`, `email`, `password`, `birthDate` и,
необязательно, `interests`, `timezone`, `locale`. Пароль — 8–128 символов.

### Пользователь

| Метод | Путь | Назначение |
| --- | --- | --- |
| `GET` | `/api/users` | Текущий профиль (массив из одного) |
| `GET` | `/api/users/:id` | Свой профиль с возрастом и знаком зодиака |
| `PATCH` | `/api/users/:id` | Обновить свой профиль/интересы |
| `DELETE` | `/api/users/:id` | Удалить свой профиль и все его данные |

```bash
curl -b cookies.txt -X PATCH http://localhost:3000/api/users/<userId> \
  -H 'content-type: application/json' \
  -d '{"interests":["технологии","кино","путешествия"]}'
```

В ответах профиля дополнительно рассчитываются:

- `age` — полное количество лет на сегодня;
- `zodiac` — `{ key, name, symbol }` западного знака зодиака.

### Привычки

| Метод | Путь | Назначение |
| --- | --- | --- |
| `GET` | `/api/habits?includeArchived=true` | Привычки пользователя |
| `POST` | `/api/habits` | Создать привычку |
| `GET` | `/api/habits/:id` | Одна привычка |
| `PATCH` | `/api/habits/:id` | Изменить/архивировать (`{"archived": true}`) |
| `DELETE` | `/api/habits/:id` | Удалить вместе с историей |
| `GET` | `/api/habits/:id/checkins?from=&to=&limit=` | История отметок |
| `PUT` | `/api/habits/:id/checkins/:date` | Отметить выбранный день (идемпотентно) |
| `DELETE` | `/api/habits/:id/checkins/:date` | Снять отметку |

Отметка хранится отдельно для пары **привычка + дата**. Поэтому при смене
выбранного дня возвращаются ровно его отметки. Повторный `PUT` за ту же дату
обновляет запись, а не создаёт дубль.

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/habits \
  -H 'content-type: application/json' \
  -d '{"title":"Чтение 20 минут","daysOfWeek":[1,2,3,4,5]}'

curl -b cookies.txt -X PUT \
  http://localhost:3000/api/habits/<habitId>/checkins/2026-12-07 \
  -H 'content-type: application/json' \
  -d '{"completed":true,"note":"Глава 4"}'
```

### Календарь

| Метод | Путь | Назначение |
| --- | --- | --- |
| `GET` | `/api/calendar/day?date=YYYY-MM-DD` | День: события, привычки, отметки, статистика |
| `GET` | `/api/calendar/events?from=&to=` | События за период (до 500) |
| `POST` | `/api/calendar/events` | Создать событие |
| `GET` | `/api/calendar/events/:id` | Одно событие |
| `PATCH` | `/api/calendar/events/:id` | Изменить событие |
| `DELETE` | `/api/calendar/events/:id` | Удалить событие |

`GET /api/calendar/day` возвращает:

```json
{
  "data": {
    "date": "2026-12-07",
    "weekday": "понедельник",
    "isToday": true,
    "user": {
      "id": "...",
      "name": "Анна",
      "age": 32,
      "zodiac": { "key": "cancer", "name": "Рак", "symbol": "♋" }
    },
    "events": [],
    "habits": [
      {
        "habit": {
          "id": "...",
          "title": "Чтение 20 минут",
          "daysOfWeek": [1, 2, 3, 4, 5]
        },
        "scheduled": true,
        "checkin": {
          "date": "2026-12-07",
          "completed": true,
          "note": "Глава 4"
        }
      }
    ],
    "stats": {
      "habitsTotal": 3,
      "habitsScheduled": 2,
      "habitsCompleted": 1,
      "completionRate": 50
    }
  }
}
```

## Схема данных

### `users`

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | UUID | Идентификатор |
| `name` | string | Имя, 1–80 символов |
| `email` | string \| null | Уникальный, обязателен для входа |
| `password_hash` | string \| null | `scrypt`-хеш с солью |
| `birth_date` | `YYYY-MM-DD` | Не в будущем, не раньше 1900-01-01 |
| `timezone` | IANA | По умолчанию `UTC` |
| `locale` | string | По умолчанию `ru-RU` |
| `interests` | JSON-массив | До 20 интересов, без дублей |

### `sessions`

`id` (SHA-256 токена), `user_id`, `expires_at`, `created_at`. Просроченные
сессии удаляются при создании новой.

### `habits` и `habit_checkins`

Привычка: `title` (1–100), `description`, `color` (`#RRGGBB`), `icon`,
`days_of_week` (0 — воскресенье), `archived`. Отметка: `habit_id`, `date`,
`completed`, `note`.

### `calendar_events`

`title` (1–120), `date`, `start_time`/`end_time` (`HH:MM`, конец позже начала),
`all_day`, необязательные `description`, `location`, `color`.

## Структура кода (FSD)

```text
src/app/                 Next.js: layout, страницы /, /login, Route Handlers
src/views/               Страницы-слои: dashboard, login
src/widgets/             Композитные блоки: шапка, сводка дня, панели
src/features/            Действия: auth-by-email, logout, create-habit,
                         toggle-habit-checkin, create/delete-calendar-event,
                         edit-interests
src/entities/            Типы сущностей: user, habit, calendar
src/shared/              UI-кит, API-клиент, даты, cn
src/server/              backend: db, auth, password, users, habits,
                         calendar, http, validation
src/proxy.ts             ранний редирект на /login без cookie
scripts/seed.mjs         демо-данные
scripts/api-smoke.mjs    интеграционная проверка API
```

Слой страниц назван `src/views`, а не `src/pages`, чтобы не конфликтовать с
зарезервированной директорией Next.js.

## Ограничения текущего этапа

- SQLite-файл подходит для локального запуска; на serverless-хостинге нужен
  внешний диск или managed-БД (например, Postgres).
- События не поддерживают повторения (RRULE) и напоминания.
- Новости, гороскоп, Таро, кубик и адаптация подборки ещё не реализованы —
  типы и плитки интерфейса оставлены расширяемыми.
- Нет восстановления пароля и подтверждения email.

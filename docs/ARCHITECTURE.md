# Архітектура News Hub

## Компоненти

| Сервіс  | Роль                                                                 | Доступ ззовні  |
|---------|----------------------------------------------------------------------|----------------|
| web     | Next.js: UI, авторизація, API для запуску оновлення та конфігу       | так (ngrok)    |
| n8n     | Збір джерел, дедуплікація, повний текст, LLM-скорочення, запис у БД  | ні             |
| MongoDB | Колекції `articles`, `refresh_runs`                                   | ні             |
| ngrok   | Тунель лише до web                                                   | —              |

## Потік оновлення

```
[Кнопка «Оновити»]
      │
      ▼
POST /api/refresh  (сесія)
      │  0. замок: якщо вже є running молодший за 15 хв, повертає його
      │     { runId, status: "running", alreadyRunning: true } і більше нічого не робить;
      │     running старший за 15 хв позначається failed (error: "timeout")
      │  1. створює запис refresh_runs { status: "running", progress: 0/0, stats: нулі }
      │  2. викликає вебхук n8n (таймаут 10 с):
      │       POST N8N_WEBHOOK_URL
      │       Header: X-Webhook-Secret: <N8N_WEBHOOK_SECRET>
      │       Body:   { "runId": "<id>" }
      │     n8n відповідає одразу (не чекає завершення)
      │     n8n недоступний / не 2xx / таймаут → запуск failed, відповідь 502 { error, runId }
      │  3. повертає { runId, status: "running", alreadyRunning: false }
      ▼
n8n workflow
      │  1. GET /api/internal/config  (Header: X-Internal-Secret) → home + sections
      │  2. збирає джерела
      │  3. відсікає дублі за urlHash
      │  4. завантажує повний текст нових статей
      │  5. викликає LLM (titleUk, summaryUk, tags, importance)
      │  6. upsert у articles
      │  7. оновлює refresh_runs → status "done" або "failed" (+ stats, error)
      ▼
UI опитує GET /api/refresh/status кожні 3 секунди, доки status = "running";
після "done" робить router.refresh(), і нові пости з'являються без перезавантаження
```

Логіка замка — `src/lib/refresh/lock.ts`; атомарність гарантує унікальний частковий індекс
`refresh_runs { status: 1 }` (лише для `status: "running"`): друга вставка падає з E11000,
і запит отримує вже наявний запуск. Тому подвійний клік чи дві вкладки не створюють двох запусків.

### Тестовий режим `MOCK_N8N=true`

Next.js не викликає вебхук, а сам імітує запуск (`src/lib/refresh/mock-run.ts`, через `after()`):
приблизно за 10 с додає 3–5 демо-постів (`demo: true`, один із них — у `home`), оновлює `progress`
і наприкінці ставить `done` зі `stats`. Демо-пости прибирає `npm run seed:clear`.

## Колекція `articles`

| Поле             | Тип        | Опис                                                                 |
|------------------|------------|----------------------------------------------------------------------|
| `urlHash`        | string     | Унікальний. sha256 нормалізованого URL                               |
| `url`            | string     | Посилання на оригінал                                                |
| `sectionId`      | string     | Ідентифікатор відділення; `'home'` — для топ-3 головної              |
| `tabId`          | string?    | Вкладка всередині відділення (необов'язково)                         |
| `sourceId`       | string     | Ідентифікатор джерела з конфігу                                      |
| `originalTitle`  | string     | Оригінальний заголовок                                               |
| `titleUk`        | string     | Заголовок українською                                                |
| `summaryUk`      | string     | Скорочений пост українською, до `targetChars` символів               |
| `tags`           | string[]   | Теги                                                                 |
| `importance`     | number     | Важливість 1–10                                                      |
| `publishedAt`    | Date       | Дата публікації оригіналу                                            |
| `fetchedAt`      | Date       | Коли статтю зібрано (основа для TTL)                                 |
| `originalLength` | number     | Довжина оригінального тексту, символів                               |

## Колекція `refresh_runs`

| Поле         | Тип                                   | Опис                                  |
|--------------|---------------------------------------|---------------------------------------|
| `status`     | `'running' \| 'done' \| 'failed'`     | Стан запуску                          |
| `startedAt`  | Date                                  | Початок                               |
| `finishedAt` | Date?                                 | Завершення                            |
| `progress`   | `{ done: number, total: number }`     | Прогрес обробки                       |
| `stats`      | `{ found, new, summarized, skipped, errors }` (numbers) | Підсумкова статистика |
| `error`      | string?                               | Текст помилки для `failed`            |

Запуск, що висить у `running` довше **15 хвилин**, вважається завислим: його закриває як
`failed` (`error: "timeout"`) наступний `POST /api/refresh` або `GET /api/refresh/status`.
Одночасно може бути лише один запуск у `running` (унікальний частковий індекс).

Оновлення від n8n мають фільтрувати за `{ _id: runId, status: "running" }`, щоб запізнілий
запис не «воскресив» запуск, уже закритий за таймаутом.

## Індекси

- `articles`: `{ urlHash: 1 }` — unique
- `articles`: `{ sectionId: 1, tabId: 1, publishedAt: -1 }`
- `articles`: `{ fetchedAt: 1 }` — TTL, `expireAfterSeconds: 3888000` (45 днів)
- `refresh_runs`: `{ startedAt: -1 }`
- `refresh_runs`: `{ status: 1 }` — unique, `partialFilterExpression: { status: "running" }`

## API

| Метод та шлях                | Авторизація              | Відповідь                          |
|------------------------------|--------------------------|------------------------------------|
| `POST /api/auth/login`       | — (`{ password }`)       | `{ ok }` + cookie; 401, 429        |
| `POST /api/auth/logout`      | сесія                    | 303 → `/login`, cookie очищено     |
| `POST /api/refresh`          | сесія                    | `{ runId, status: "running", alreadyRunning }`; 502 `{ error, runId }` — n8n недоступний |
| `GET /api/refresh/status`    | сесія                    | `{ runId, status, progress, stats, startedAt, finishedAt, error, lastSuccessAt, stale }` останнього запуску (поля `null`, якщо запусків не було) |
| `GET /api/internal/config`   | заголовок `X-Internal-Secret` | `{ home, sections }`          |

## Безпека

- Єдиний пароль (`AUTH_PASSWORD`, порівняння constant-time); сесія — підписаний JWT (`jose`, HS256, `SESSION_SECRET`) у httpOnly-cookie на 30 днів.
- `src/proxy.ts` (колишній middleware) пускає без сесії лише `/login`, `/api/auth/login`, `/api/health`, `/api/internal/config` і статику; сторінки → редірект на `/login`, API → 401. Для `/<id>`, якого немає в `config/sections.ts`, Proxy одразу відповідає 404 (сторінка `[sectionId]` зі стрімінгом не може повернути цей статус сама); нову сторінку верхнього рівня треба додати в `STATIC_TOP_LEVEL_SEGMENTS`.
- Захист від перебору: не більше 5 невдалих входів з IP за 15 хв (у пам'яті процесу), далі 429; IP — крайній правий запис `X-Forwarded-For` (його додає ngrok).
- web → n8n: `X-Webhook-Secret` (`N8N_WEBHOOK_SECRET`).
- n8n → web: `X-Internal-Secret` (`INTERNAL_API_SECRET`).
- ngrok виставляє назовні лише web. n8n і MongoDB доступні тільки у внутрішній мережі Docker.
- Секрети лише у змінних середовища, ніколи в коді чи в репозиторії.

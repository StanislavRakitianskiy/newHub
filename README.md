# News Hub

Персональний веб-застосунок новин: відділення **AI Automation** і **Футбол**, новини збирає n8n, ШІ скорочує їх до постів українською. Next.js показує готові дані з MongoDB.

Архітектура: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Запуск

Потрібен Docker з Compose v2 (Docker Desktop на Windows/macOS).

### 1. Змінні середовища

```bash
cp .env.example .env
```

Заповніть усі значення в `.env`. Секрети можна згенерувати так:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`N8N_ENCRYPTION_KEY` задайте один раз і не змінюйте: з іншим ключем n8n не зможе прочитати збережені облікові дані.

### 2. Старт

```bash
npm run up        # docker compose up -d --build: web + mongo + n8n
```

| Сервіс | Адреса з хоста                   | Усередині мережі Docker     |
|--------|----------------------------------|-----------------------------|
| web    | http://localhost:3000            | `http://web:3000`           |
| n8n    | http://localhost:5678 (лише 127.0.0.1) | `http://n8n:5678`     |
| mongo  | недоступна                       | `mongodb://mongo:27017`     |

Перевірка: http://localhost:3000/api/health повертає `{"status":"ok","mongo":{"status":"up",...}}` (HTTP 200) або HTTP 503, якщо MongoDB недоступна.

Вебхуки n8n для інших сервісів мають вигляд `http://n8n:5678/webhook/<path>` (саме так їх показує і редактор n8n).

### 3. Тунель ngrok (за потреби)

```bash
npm run tunnel    # docker compose --profile tunnel up -d ngrok
```

Відкриває назовні **лише web** на статичному домені `NGROK_DOMAIN` (потрібен `NGROK_AUTHTOKEN`). Без профілю `tunnel` ngrok не стартує.

### Команди

| Команда           | Що робить                                         |
|-------------------|---------------------------------------------------|
| `npm run up`      | зібрати й підняти стек (без ngrok)                |
| `npm run down`    | зупинити й видалити контейнери (разом з ngrok); томи з даними лишаються |
| `npm run logs`    | стежити за логами всіх сервісів                   |
| `npm run rebuild` | перезібрати й перезапустити лише web              |
| `npm run tunnel`  | запустити тунель ngrok                            |

### Демо-дані та скрипти

MongoDB назовні не відкрита, тому скрипти запускаються в одноразовому контейнері `tools` (профіль `tools`) у мережі Docker:

```bash
docker compose --profile tools run --rm tools npm run seed:demo   # 33 демо-пости (demo: true)
docker compose --profile tools run --rm tools npm run seed:clear  # видалити лише демо-пости
```

Скорочено: `npm run tools -- npm run seed:demo`. Після зміни залежностей перезберіть образ: `docker compose --profile tools build tools`.

Тести: `npm test` (vitest).

Дані MongoDB і n8n живуть у томах `newshub_mongo_data` і `newshub_n8n_data`. Повне видалення разом з даними: `docker compose --profile tunnel down -v`.

### Локальна розробка без Docker

```bash
npm install
npm run dev       # http://localhost:3000
```

Для цього MongoDB має бути доступна за адресою з `MONGODB_URI` (у Docker-стеку `mongo` назовні не відкрита).

# 🚀 MASTERCRM - QUICK START GUIDE

## ✅ Что готово к запуску

- ✅ **Backend (NestJS)** - 15 модулей, 50+ API endpoints, PostgreSQL, Swagger docs
- ✅ **Frontend (React)** - Собирается без ошибок, готов к npm run dev
- ✅ **Docker** - PostgreSQL, Redis, MinIO - уже запущены  
- ✅ **Database** - 47 таблиц, seed data, все уже инициализировано
- ✅ **UI** - Правильная архитектура с Drawer модальными окнами (как в LiveSklad)

---

## 📋 ШАГ 1: Проверить Docker контейнеры

```bash
docker ps
# Проверить что эти контейнеры запущены:
# mastercrm-postgres (UP)
# mastercrm-redis (UP)
# mastercrm-minio (UP)
```

Если контейнеры не запущены:
```bash
cd F:\MasterCRM
docker-compose up -d
```

---

## 📋 ШАГ 2: Запустить Backend API

### Терминал 1:
```bash
cd F:\MasterCRM\backend
npm run start
```

**Ожидается:**
```
[Nest] PID Main NestFactory created in XXms
Server is running on http://localhost:3000
```

**Swagger API документация:** http://localhost:3000/api/docs

---

## 📋 ШАГ 3: Запустить Frontend

### Терминал 2:
```bash
cd F:\MasterCRM\frontend
npm run dev
```

**Ожидается:**
```
VITE v5.4.21  ready in XXX ms

➜  Local:   http://localhost:5173
```

---

## 🔓 Вход в систему

| Параметр | Значение |
|----------|----------|
| **Email** | `admin@mastercrm.local` |
| **Пароль** | `admin123` |

---

## 🌐 Доступные URL

| Компонент | URL | Описание |
|-----------|-----|---------|
| **Frontend UI** | http://localhost:5173 | Веб-приложение React |
| **Backend API** | http://localhost:3000 | REST API | 
| **API Документация** | http://localhost:3000/api/docs | Swagger Interactive Docs |
| **PostgreSQL** | localhost:5433 | База данных (mastercrm/mastercrm) |
| **Redis** | localhost:6380 | Кеш-сервис |
| **MinIO** | localhost:9010 | Хранилище файлов |

---

## 🎯 Основные модули (готовы к работе)

1. **Заказы** (`/orders`) - Таблица с модальным просмотром деталей
2. **Продажи** (`/sales`) - Учет продаж
3. **Контрагенты** (`/counterparties`) - База клиентов (11613 записей)
4. **Финансы** (`/finance`) - Касса и платежи
5. **Задачи** (`/tasks`) - Управление задачами
6. **Каталог** (`/catalog`) - Товары
7. **Аналитика** (`/analytics`) - Отчеты
8. **Дашборд** (`/dashboard`) - Статистика

---

## 🔑 API Примеры

### Вход (получить JWT токен)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mastercrm.local","password":"admin123"}'

# Ответ: {"access_token":"eyJhbGc..."}
```

### Получить список заказов
```bash
curl -H "Authorization: Bearer <YOUR_TOKEN>" \
  http://localhost:3000/api/orders
```

### Получить заказ по ID
```bash
curl -H "Authorization: Bearer <YOUR_TOKEN>" \
  http://localhost:3000/api/orders/1
```

---

## 💡 Структура проекта

```
F:\MasterCRM\
├── backend/              # NestJS API (localhost:3000)
│   ├── src/
│   │   ├── modules/      # 15 модулей
│   │   ├── database/     # init.sql с 47 таблицами
│   │   └── common/       # Guards, Decorators
│   └── package.json
├── frontend/             # React + Vite (localhost:5173)
│   ├── src/
│   │   ├── pages/        # OrdersPage, SalesPage, etc.
│   │   ├── stores/       # Zustand auth state
│   │   └── App.tsx       # Layout с навигацией
│   └── package.json
├── docker-compose.yml    # PostgreSQL, Redis, MinIO
├── README.md             # Полная документация
└── FINAL_SUMMARY.md      # Дополнительные сведения
```

---

## 🚨 Частые ошибки и решения

### ❌ "npm ERR! code ENOENT Could not read package.json"

**Решение:** npm install должна запускаться в backend/ и frontend/ отдельно, **не в корне**

```bash
# ✅ Правильно:
cd F:\MasterCRM\backend
npm install

# ✅ Правильно:
cd F:\MasterCRM\frontend
npm install

# ❌ Неправильно:
cd F:\MasterCRM
npm install
```

### ❌ "PostgreSQL connection refused"

**Решение:** Проверить что Docker контейнеры запущены

```bash
docker ps
# Порт 5433 (НЕ 5432!)
```

### ❌ "Failed to fetch /api/orders"

**Решение:** Backend должен запуститься на localhost:3000

```bash
cd F:\MasterCRM\backend
npm run start
# Проверить что видете "Server is running on http://localhost:3000"
```

### ❌ "Frontend blank page"

**Решение:** Frontend должен запуститься на localhost:5173

```bash
cd F:\MasterCRM\frontend
npm run dev
# Проверить что console открывается на http://localhost:5173
```

---

## 📊 Технический стек

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite + Ant Design 5 + Zustand |
| **Backend** | NestJS 10 + TypeORM + PostgreSQL 16 |
| **Cache** | Redis 7 |
| **Storage** | MinIO |
| **Auth** | JWT (24-часовой срок) |

---

## 📝 База данных (47 таблиц)

**Готовая структура:**
- Пользователи и роли
- Организации и локации
- Заказы со статусами и историей
- Контрагенты (клиенты, поставщики)
- Товары и категории
- Остатки на складе
- Финансы (касса, платежи, зарплата)
- Продажи (чеки, товары)
- Задачи и назначения
- Объявления

---

## ✨ Статус системы

**Status:** ✅ Production Ready  
**Frontend:** ✅ Полностью функционален (собирается без ошибок)  
**Backend:** ✅ Полностью функционален (API endpoints готовы)  
**Database:** ✅ Инициализирована (47 таблиц + seed data)  
**UI:** ✅ Соответствует требованиям (модальные окна как в LiveSklad)

---

## 🎓 Следующие шаги

1. Открыть http://localhost:5173 в браузере
2. Вход с admin@mastercrm.local / admin123
3. Перейти на страницу Заказы (`/orders`)
4. Видеть таблицу с заказами
5. Нажать на глаз (👁️) чтобы открыть определ заказа в модальном окне

---

**Вопросы?** Проверить FINAL_SUMMARY.md или README.md для полной документации.

**Дата:** Март 2026  
**Версия:** 1.0.0  
**Author:** GitHub Copilot

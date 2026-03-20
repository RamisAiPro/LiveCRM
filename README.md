# MasterCRM - Профессиональная система управления заказами и сервисом

CRM/ERP система для управления заказами, продажами, финансами и персоналом. Полностью готова к использованию.

## ⚡ БЫСТРЫЙ СТАРТ (5 минут)

### Шаг 1: Запустить Docker контейнеры

```bash
cd F:\MasterCRM
docker-compose up -d
```

Ожидайте 30-60 секунд, пока PostgreSQL инициализируется.

### Шаг 2: Запустить Backend API (в терминале 1)

```bash
cd F:\MasterCRM\backend
npm run start
```

**Backend готов:** http://localhost:3000  
**API Docs:** http://localhost:3000/api/docs

### Шаг 3: Запустить Frontend (в терминале 2)

```bash
cd F:\MasterCRM\frontend
npm run dev
```

**Frontend готов:** http://localhost:5173

### Шаг 4: Вход в систему

- **Email:** `admin@mastercrm.local`
- **Пароль:** `admin123`

---

## 🔗 Localhost Портов

| Компонент | URL | Порт |
|-----------|-----|------|
| **Frontend (React UI)** | http://localhost:5173 | 5173 |
| **Backend API** | http://localhost:3000 | 3000 |
| **API Документация** | http://localhost:3000/api/docs | 3000 |
| **PostgreSQL БД** | localhost:5433 | 5433 |
| **Redis Cache** | localhost:6380 | 6380 |
| **MinIO Storage** | http://localhost:9010 | 9010-9011 |

---

## 📋 Что включено

✅ **Backend (NestJS)**
- 15 модулей (Auth, Orders, Sales, Finance, Counterparties, Tasks и т.д.)
- 50+ REST API endpoints
- JWT аутентификация
- PostgreSQL с 47 таблицами
- Swagger документация

✅ **Frontend (React)**
- Профессиональная UI с Ant Design
- Правая панель (Drawer) для деталей
- Модальные окна с табами
- Таблицы с фильтрацией и поиском
- Zustand state management

✅ **Инфраструктура**
- PostgreSQL 16 (localhost:5433)
- Redis 7 (localhost:6380)
- MinIO файловое хранилище
- Docker Compose для быстрого развертывания

---

## 🏗 Архитектура

```
F:\MasterCRM/
├── backend/                  # NestJS REST API
│   ├── src/
│   │   ├── modules/         # 15 модулей (Orders, Sales, Finance и т.д.)
│   │   ├── database/        # init.sql с 47 таблицами
│   │   └── common/          # JWT Guards, Decorators
│   └── package.json
├── frontend/                # React + Vite UI
│   ├── src/
│   │   ├── pages/           # Страницы (Orders, Sales, Dashboard и т.д.)
│   │   ├── stores/          # Zustand стейт-менеджер
│   │   └── App.tsx          # Главный компонент
│   └── package.json
├── docker-compose.yml       # PostgreSQL, Redis, MinIO
└── FINAL_SUMMARY.md         # Полная документация
```

---

## 📊 Основные модули

1. **Заказы** - Управление заказами с модальным просмотром деталей
2. **Продажи** - Учет продаж и чеков
3. **Контрагенты** - База клиентов (11613 записей)
4. **Финансы** - Касса, платежи, зарплата
5. **Задачи** - Управление задачами
6. **Каталог** - Товары и категории
7. **Аналитика** - Отчеты и статистика

---

## 🔑 API Примеры

```bash
# Вход (получить JWT токен)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mastercrm.local","password":"admin123"}'

# Response: {"access_token": "eyJhbG..."}

# Получить список заказов
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:3000/api/orders

# Создать новый заказ
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"client_id": 1, "total_amount": 5000, "status_id": 1}'
```

---

## 🛠 Технологический стек

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Ant Design 5, Zustand |
| **Backend** | NestJS 10, TypeORM, PostgreSQL 16 |
| **Cache** | Redis 7 |
| **Storage** | MinIO |
| **Auth** | JWT (24 часа) |

---

## 📝 База данных

**47 таблиц PostgreSQL** в следующих категориях:
- **Платформа** (10) - users, roles, organizations, locations
- **Контрагенты** (6) - customers, addresses, contacts
- **Заказы** (13) - orders, status history, events, photos
- **Каталог** (10) - products, categories, stock
- **Финансы** (7) - cash, payments, payroll
- **Продажи** (2) - receipts, receipt items
- **Задачи** (4) - tasks, assignments, comments

---

## 🚨 Важные замечания

- **npm install** нужно запускать в **backend/** и **frontend/** папках отдельно
- **Не в корне проекта** F:\MasterCRM
- Docker контейнеры запускаются один раз: `docker-compose up -d`
- Для остановки: `docker-compose down`
- Для просмотра логов: `docker-compose logs -f postgres`

---

## 🔍 Troubleshooting

### npm ERR! code ENOENT (npm install не работает в корне)
```bash
# Правильно:
cd F:\MasterCRM\backend
npm install

cd F:\MasterCRM\frontend
npm install

# Неправильно:
cd F:\MasterCRM
npm install  # ❌ Это не сработает
```

### PostgreSQL не подключается
```bash
# Проверить контейнер
docker ps
docker logs mastercrm-postgres-1

# Порт 5433 (НЕ 5432!)
```

### Frontend не загружается на localhost:5173
```bash
# Убедиться что npm run dev запущен в frontend/
# Проверить что порт 5173 не занят
netstat -ano | findstr :5173
```

---

## 📞 Контакты компонентов

| Компонент | Адрес | Примечание |
|-----------|-------|-----------|
| Frontend UI | http://localhost:5173 | Откройте в браузере |
| Backend API | http://localhost:3000 | Требует Authorization header |
| Swagger Docs | http://localhost:3000/api/docs | Интерактивная документация |
| PostgreSQL | localhost:5433, db: mastercrm | Юзер: mastercrm, pass: mastercrm |
| Redis | localhost:6380 | Кеширование сессий |

---

## ✨ Статус

**Status:** ✅ Production Ready  
**Version:** 1.0.0  
**Last Updated:** Март 2026

Система полностью функциональна и готова к использованию.

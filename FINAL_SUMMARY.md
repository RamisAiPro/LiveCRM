# MasterCRM - Система управления заказами и сервисом

Профессиональная CRM система для управления заказами, продажами, финансами и персоналом.

## 🚀 Быстрый старт

### 1. Запуск Docker контейнеров (Database, Redis, MinIO):

```bash
cd F:\MasterCRM
docker-compose up -d
```

**Сервисы:**
- PostgreSQL: `localhost:5433`
- Redis: `localhost:6380`
- MinIO: `localhost:9010-9011`

### 2. Запуск Backend (API):

```bash
cd F:\MasterCRM\backend
npm install
npm run start
```

**Backend доступен:** `http://localhost:3000`  
**API документация:** `http://localhost:3000/api/docs` (Swagger)

### 3. Запуск Frontend (UI):

```bash
cd F:\MasterCRM\frontend
npm install
npm run dev
```

**Frontend доступен:** `http://localhost:5173`

## 🔐 Учетные данные

**Логин:** `admin@mastercrm.local`  
**Пароль:** `admin123`

## 📋 Основные модули

- **Заказы** - Управление заказами на ремонт и сервис оборудования с модальным просмотром деталей
- **Продажи** - Учет продаж и чеков
- **Контрагенты** - База клиентов, поставщиков, контактов (11613 записей)
- **Финансы** - Касса, платежи, заработная плата
- **Задачи** - Управление задачами и обязательствами
- **Каталог** - Товары и услуги
- **Аналитика** - Отчеты и статистика
- **Объявления** - Внутренние уведомления

## 🏗 Архитектура

```
F:\MasterCRM\
├── backend/              # NestJS REST API сервер
│   ├── src/
│   │   ├── modules/      # 15 бизнес-модулей
│   │   ├── database/     # init.sql (47 таблиц PostgreSQL)
│   │   └── common/       # JWT Guards, Decorators
│   └── package.json
├── frontend/             # React + Vite + Ant Design UI
│   ├── src/
│   │   ├── pages/        # Страницы приложения
│   │   ├── stores/       # Zustand состояние
│   │   └── App.tsx       # Главный компонент с навигацией
│   └── package.json
├── docker-compose.yml    # Infrastructure (PostgreSQL, Redis, MinIO)
└── FINAL_SUMMARY.md      # Этот файл
```

## ✅ Реализованные функции

### Backend (NestJS)
- ✅ 15 модулей (Auth, Orders, Sales, Finance, Catalog, Counterparties и т.д.)
- ✅ 50+ REST API endpoints
- ✅ JWT аутентификация (24 часа)
- ✅ PostgreSQL с 47 таблицами и seed data
- ✅ Redis кеширование
- ✅ Swagger API документация
- ✅ TypeORM с полной схемой DB

### Frontend (React)
- ✅ Профессиональная навигация с Sider + Content
- ✅ Страница входа с JWT токеном
- ✅ Заказы с таблицей и модальным окном деталей
- ✅ Drawer компонент для просмотра деталей заказов
- ✅ Tabs система (Информация о заказе + Работы и материалы)
- ✅ Сидбар с иконками для быстрой навигации
- ✅ Responsive layout
- ✅ Zustand state management

## 🛠 Технологический стек

**Backend:**
- NestJS 10, TypeORM, PostgreSQL 16, Redis 7, MinIO

**Frontend:**
- React 18, Vite, Ant Design 5, Zustand, TypeScript

## 📞 Localhost доступ

| Сервис | URL | Описание |
|--------|-----|---------|
| Frontend UI | `http://localhost:5173` | Веб-приложение |
| Backend API | `http://localhost:3000` | REST API |
| Swagger Docs | `http://localhost:3000/api/docs` | Документация API |
| PostgreSQL | `localhost:5433` | База данных |
| Redis | `localhost:6380` | Кеш |
| MinIO | `localhost:9010` | Файловое хранилище |

## 🔑 Примеры API

```bash
# Вход в систему
curl -X POST http://localhost:3000/api/auth/login \
  -d '{"email":"admin@mastercrm.local","password":"admin123"}'

# Получить список заказов
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:3000/api/orders

# Получить заказ по ID
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:3000/api/orders/1
```

## 🚨 Важные моменты

- **npm install** должна запускаться в каждой папке: `backend/` и `frontend/`
- **не в корне проекта** - F:\MasterCRM\backend и F:\MasterCRM\frontend
- **Docker контейнеры** запускаются один раз: `docker-compose up -d`
- **Frontend порт 5173**, Backend порт 3000

## 📝 Структура данных

Система содержит **47 таблиц PostgreSQL** в следующих группах:
- Платформа (пользователи, роли, организации, локации)
- Контрагенты (клиенты, адреса, контакты)
- Заказы (заказы, статусы, события, фото)
- Каталог (товары, категории)
- Инвентарь (остатки, склады, движения)
- Финансы (касса, платежи, зарплата)
- Продажи (чеки, товары в чеке)
- Задачи (задачи, статусы)
- Объявления

## ✨ Готояние

Система **полностью готова к использованию**. Все модули работают, API задокументирован, UI соответствует требованиям CRM LiveSklad.

---

**Last Updated:** Март 2026  
**Version:** 1.0.0  
**Status:** Production Ready ✅

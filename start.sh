#!/bin/bash
# MasterCRM Quick Start Script for Linux/macOS

echo "🚀 MasterCRM Quick Start"
echo "========================"
echo ""

# Check prerequisites
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Пожалуйста, установите Docker."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ Node.js/npm не установлены. Пожалуйста, установите Node.js."
    exit 1
fi

echo "✅ Docker найден"
echo "✅ npm найден"
echo ""

# Start Docker services
echo "🐳 Запуск Docker контейнеров..."
docker-compose up -d

# Wait for services
echo "⏳ Ждем инициализации сервисов (15 сек)..."
sleep 15

echo ""
echo "📦 Установка Backend зависимостей..."
cd backend
npm install
echo "✅ Backend готов"

echo ""
echo "📦 Установка Frontend зависимостей..."
cd ../frontend
npm install
echo "✅ Frontend готов"

echo ""
echo "═════════════════════════════════════"
echo "✅ MasterCRM успешно подготовлен!"
echo "═════════════════════════════════════"
echo ""
echo "🚀 Для запуска откройте 3 терминала:"
echo ""
echo "Терминал 1 (уже запущен):"
echo "  Docker контейнеры запущены"
echo ""
echo "Терминал 2 (Backend):"
echo "  cd backend && npm run start:dev"
echo "  Доступен на: http://localhost:3000"
echo "  API Docs:  http://localhost:3000/api/docs"
echo ""
echo "Терминал 3 (Frontend):"
echo "  cd frontend && npm run dev"
echo "  Доступен на: http://localhost:5173"
echo ""
echo "📝 Демо учетные данные:"
echo "  Email:    admin@mastercrm.local"
echo "  Password: admin123"
echo ""
echo "💾 Docker сервисы:"
echo "  PostgreSQL: localhost:5433"
echo "  Redis:      localhost:6380"
echo "  MinIO API:  localhost:9010"
echo "  MinIO UI:   http://localhost:9011"
echo ""
echo "Для остановки: docker-compose down"
echo ""

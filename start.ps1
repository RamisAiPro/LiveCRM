# MasterCRM Quick Start for Windows

Write-Host "🚀 MasterCRM Quick Start" -ForegroundColor Green
Write-Host "========================" -ForegroundColor Green
Write-Host ""

# Check prerequisites
$docker = Get-Command docker -ErrorAction SilentlyContinue
$npm = Get-Command npm -ErrorAction SilentlyContinue

if (-not $docker) {
    Write-Host "❌ Docker не установлен. Пожалуйста, установите Docker." -ForegroundColor Red
    exit 1
}

if (-not $npm) {
    Write-Host "❌ Node.js/npm не установлены. Пожалуйста, установите Node.js." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Docker найден" -ForegroundColor Green
Write-Host "✅ npm найден" -ForegroundColor Green
Write-Host ""

# Start Docker services
Write-Host "🐳 Запуск Docker контейнеров..." -ForegroundColor Cyan
docker-compose up -d

# Wait for services
Write-Host "⏳ Ждем инициализации сервисов (15 сек)..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

Write-Host ""
Write-Host "📦 Установка Backend зависимостей..." -ForegroundColor Cyan
Set-Location backend
npm install
Write-Host "✅ Backend готов" -ForegroundColor Green

Write-Host ""
Write-Host "📦 Установка Frontend зависимостей..." -ForegroundColor Cyan
Set-Location ..\frontend
npm install
Write-Host "✅ Frontend готов" -ForegroundColor Green

Write-Host ""
Write-Host "═════════════════════════════════════" -ForegroundColor Green
Write-Host "✅ MasterCRM успешно подготовлен!" -ForegroundColor Green
Write-Host "═════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Для запуска откройте 3 терминала PowerShell:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Терминал 1 (уже запущен):" -ForegroundColor Yellow
Write-Host "  Docker контейнеры запущены"
Write-Host ""
Write-Host "Терминал 2 (Backend):" -ForegroundColor Yellow
Write-Host "  cd backend" -ForegroundColor Gray
Write-Host "  npm run start:dev" -ForegroundColor Gray
Write-Host "  Доступен на: http://localhost:3000" -ForegroundColor Gray
Write-Host "  API Docs:    http://localhost:3000/api/docs" -ForegroundColor Gray
Write-Host ""
Write-Host "Терминал 3 (Frontend):" -ForegroundColor Yellow
Write-Host "  cd frontend" -ForegroundColor Gray
Write-Host "  npm run dev" -ForegroundColor Gray
Write-Host "  Доступен на: http://localhost:5173" -ForegroundColor Gray
Write-Host ""
Write-Host "📝 Демо учетные данные:" -ForegroundColor Magenta
Write-Host "  Email:    admin@mastercrm.local" -ForegroundColor Gray
Write-Host "  Password: admin123" -ForegroundColor Gray
Write-Host ""
Write-Host "💾 Docker сервисы:" -ForegroundColor Magenta
Write-Host "  PostgreSQL: localhost:5433" -ForegroundColor Gray
Write-Host "  Redis:      localhost:6380" -ForegroundColor Gray
Write-Host "  MinIO API:  localhost:9010" -ForegroundColor Gray
Write-Host "  MinIO UI:   http://localhost:9011" -ForegroundColor Gray
Write-Host ""
Write-Host "Для остановки: docker-compose down" -ForegroundColor Yellow
Write-Host ""

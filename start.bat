@echo off
cd /d "%~dp0"

echo MiniBlog - запуск приложения
echo ==============================

echo 1. Сборка фронтенда...
cd frontend
call npm install > nul 2>&1
call npm run build > nul 2>&1
cd ..

echo 2. Подготовка фронтенда...
if exist public rmdir /s /q public
mkdir public
if exist frontend\dist (
  xcopy frontend\dist public /E /I /Y > nul 2>&1
)

echo 3. Проверка зависимостей...
if not exist node_modules (
  echo Установка зависимостей...
  call npm install > nul 2>&1
)

echo 4. Запуск сервера...
echo.
echo Приложение доступно на http://localhost:3000
echo.

node server.js

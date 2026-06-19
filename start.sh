#!/bin/bash

cd "$(dirname "$0")"

echo "MiniBlog - запуск приложения"
echo "=============================="

# Сборка фронтенда
echo "1. Сборка фронтенда..."
cd frontend
npm install > /dev/null 2>&1
npm run build > /dev/null 2>&1
cd ..

# Переместить dist в public
echo "2. Подготовка фронтенда..."
rm -rf public
mkdir -p public
mv frontend/dist/* public/ 2>/dev/null || true

# Переустановить зависимости backend при необходимости
if [ ! -d "node_modules" ]; then
  echo "3. Установка зависимостей..."
  npm install > /dev/null 2>&1
fi

# Запустить сервер
echo "4. Запуск сервера..."
echo ""
echo "✓ Приложение доступно на http://localhost:3000"
echo ""

node server.js

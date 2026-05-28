# Информационная система «Prizma»

Веб-приложение и мобильное приложение для автоматизации деятельности зоомагазина.

## Технологии

- **Backend**: Node.js, Express.js, Sequelize ORM, PostgreSQL
- **Frontend (Web)**: React, React Router, CSS3, HTML5
- **Mobile**: React Native
- **Аутентификация**: JWT, bcrypt
- **Документы**: PDFKit, ExcelJS
- **Файлы**: Multer

## Структура проекта

```
proect web/
├── server/          # Backend (Express.js API)
│   ├── config/      # Конфигурация БД
│   ├── controllers/ # Обработчики запросов
│   ├── middleware/   # Промежуточное ПО (auth, upload)
│   ├── models/      # Модели Sequelize
│   ├── routes/      # Маршруты API
│   ├── .env         # Переменные окружения
│   └── app.js       # Точка входа
├── client/          # Frontend (React)
│   ├── src/
│   │   ├── components/  # Компоненты React
│   │   ├── pages/       # Страницы
│   │   ├── services/    # API-сервисы
│   │   └── App.js       # Точка входа
│   └── package.json
├── uploads/         # Загруженные файлы
├── init-postgres.sql # SQL-скрипт инициализации БД
├── start.bat        # Скрипт запуска (Windows)
├── README.md        # Текущий файл
└── START.md         # Инструкция по запуску

proect mobile/
└── PrizmaApp/       # React Native приложение
    ├── src/
    ├── App.js
    └── package.json
```

## Установка и запуск

### 1. Серверная часть (Backend)

```bash
cd proect web/server

# Установка зависимостей
npm install

# Настройка переменных окружения
# Отредактируйте файл .env:
#   DB_HOST=localhost
#   DB_PORT=5432
#   DB_NAME=prizma
#   DB_USER=postgres
#   DB_PASSWORD=ваш_пароль
#   JWT_SECRET=ваш_секретный_ключ

# Инициализация базы данных PostgreSQL
# Выполните SQL-скрипт:
psql -U postgres -f ../init-postgres.sql

# Запуск сервера
npm start
# Сервер будет доступен на http://localhost:5000
```

### 2. Клиентская часть (Web)

```bash
cd proect web/client

# Установка зависимостей
npm install

# Запуск в режиме разработки
npm start
# Приложение будет доступно на http://localhost:3000
```

### 3. Мобильное приложение (React Native)

```bash
cd proect mobile/PrizmaApp

# Установка зависимостей
npm install

# Запуск на Android
npx react-native run-android

# Запуск на iOS
npx react-native run-ios
```

## API Endpoints

| Метод | Endpoint | Описание |
|-------|----------|----------|
| POST | /api/auth/register | Регистрация пользователя |
| POST | /api/auth/login | Авторизация |
| GET | /api/products | Список товаров |
| GET | /api/products/:id | Товар по ID |
| POST | /api/products | Создание товара (товаровед) |
| PUT | /api/products/:id | Обновление товара |
| DELETE | /api/products/:id | Удаление товара |
| GET | /api/categories | Список категорий |
| GET | /api/cart | Корзина пользователя |
| POST | /api/cart/add | Добавить в корзину |
| POST | /api/orders | Создать заказ |
| GET | /api/orders | История заказов |
| ... | ... | ... |

Полный список эндпоинтов описан в технической документации (Приложение А).

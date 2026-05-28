# Ассоциация выпускников

Социальная сеть для выпускников — современное приложение для построения и поддержания связей между выпускниками школы или университета.

![CI](https://github.com/USERNAME/alumni-association/workflows/CI/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![React](https://img.shields.io/badge/React-18-blue)
![Vite](https://img.shields.io/badge/Vite-5-green)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-blue)
![Redux](https://img.shields.io/badge/Redux-Toolkit-purple)

## 📋 Возможности

- **Профили выпускников** — поиск и фильтрация по году выпуска, компании, навыкам
- **Лента новостей** — публикация постов, лайки, комментарии
- **Чат** — общение между участниками
- **Доска вакансий** — размещение и поиск работы
- **Менторство** — система менторства с отзывами о менторах
- **Мероприятия** — календарь событий, регистрация
- **Админ-панель** — управление пользователями и контентом

## � Технологии

- **Фреймворк:** React 19 + TypeScript
- **Сборка:** Vite 5
- **Стили:** Tailwind CSS 4 + shadcn/ui
- **Состояние:** Redux Toolkit
- **Роутинг:** React Router v7
- **Иконки:** Lucide React
- **Дата:** date-fns
- **Уведомления:** sonner
- **UI компоненты:** Radix UI

## � Быстрый старт

### Предварительные требования

- Node.js 18+
- npm

### Установка

```bash
# Клонируйте репозиторий
git clone <repo-url>
cd "Ассоциация выпускников"

# Установите зависимости
npm install
```

### Запуск

```bash
# Режим разработки
npm run dev

# Сборка для продакшена
npm run build

# Проверка типов
npm run type-check

# Линтинг
npm run lint
```

Приложение будет доступно по адресу [http://localhost:5173](http://localhost:5173)

## ⚙️ Конфигурация

### Переменные окружения

Создайте файл `.env` в корне проекта:

```bash
# .env

# Режим API: mock (localStorage) или real (реальный API)
VITE_API_MODE=mock

# URL API сервера (только для VITE_API_MODE=real)
VITE_API_BASE_URL=http://localhost:3001/api

# WebSocket URL для real-time функций
VITE_WS_URL=ws://localhost:3001/ws

# Заголовок вкладки браузера
VITE_APP_TITLE=Ассоциация выпускников
```

### Режимы работы

| Режим | Описание | Использование |
|-------|----------|---------------|
| `mock` | Данные хранятся в localStorage | Разработка, демонстрация (по умолчанию) |
| `real` | Запросы к реальному API | Продакшен с бэкендом |

## 🏗 Архитектура

```
src/
├── app/
│   ├── admin/          # Админ-панель
│   ├── alumni/         # Профили выпускников
│   ├── chat/           # Чат
│   ├── components/     # React компоненты
│   │   └── ui/         # UI-kit (shadcn/ui)
│   ├── config/         # Конфигурация
│   ├── constants/      # Константы
│   ├── events/         # Мероприятия
│   ├── layouts/        # Layout компоненты
│   ├── mentorship/     # Система менторства
│   ├── pages/          # Страницы
│   ├── post/           # Посты и лента
│   ├── profile/        # Профиль пользователя
│   ├── routes.tsx      # Маршруты
│   ├── services/       # API-сервисы
│   │   ├── api/        # API-клиенты
│   │   │   ├── ApiService.ts
│   │   │   ├── client.ts
│   │   │   ├── config.ts
│   │   │   ├── localApiClient.ts
│   │   │   └── index.ts
│   │   └── mock/       # Mock-данные
│   ├── store/          # Redux store
│   ├── types/          # TypeScript типы
│   └── vacancy/        # Вакансии
├── styles/             # Глобальные стили
├── main.tsx            # Точка входа
└── vite-env.d.ts       # Типы Vite
```

### API-слой

Проект использует унифицированный API-сервис с автоматическим переключением между mock и real режимами:

```typescript
import { api } from './app/services/api';

// Работает одинаково в обоих режимах
const { data, success, error } = await api.auth.login({ email, password });
const vacancies = await api.vacancies.getAll();
const alumni = await api.alumni.getAll();
```

Конфигурация режима в `src/app/services/api/config.ts`:
- По умолчанию: `mock` (localStorage)
- Переменная `VITE_API_MODE` управляет режимом

## 🔐 Аутентификация

Поддерживаемые методы:
- Регистрация/вход по email и паролю
- Сохранение сессии в localStorage (mock-режим)
- Роли: User, Admin
- Защищенные роуты

## 💾 Хранение данных (Mock-режим)

В mock-режиме данные сохраняются в localStorage:

| Ключ | Описание |
|------|----------|
| `alumni_users` | Пользователи |
| `alumni_current_user` | Текущий пользователь |
| `alumni_posts` | Посты |
| `alumni_chats` | Чаты и сообщения |
| `alumni_mentor_reviews` | Отзывы о менторах |
| `alumni_auth_user` | Данные авторизации |
| `alumni_registered_users` | Зарегистрированные пользователи |

## 🧪 MockBackend

Проект включает централизованный мок-бэкенд (`MockBackend.ts`), который имитирует реальное REST API:

### Возможности

- **Сетевые задержки** — 300-800ms для реалистичности
- **HTTP-коды ответов** — 200, 201, 400, 401, 403, 404, 409, 500
- **JWT-подобная аутентификация** — с токенами и сроком жизни
- **Валидация данных** — email, пароль, обязательные поля
- **Генерация ID и timestamps** — автоматически
- **Seed-данные** — демо-данные при первом запуске

### Использование

```typescript
import { MockBackend } from './app/services/api';

// Авторизация
const result = await MockBackend.auth.login('user@test.com', 'password');
if (result.status === 200) {
  console.log('Успех:', result.data.user);
} else {
  console.error('Ошибка:', result.error); // Например: "Неверный пароль"
}

// Работа с постами
const posts = await MockBackend.posts.getAll();
const newPost = await MockBackend.posts.create('Текст поста');
await MockBackend.posts.like(postId);

// Менторство
const mentors = await MockBackend.users.getMentors();
const application = await MockBackend.mentorship.createApplication(mentorId, {
  goals: 'Хочу научиться React',
  experience: '1 год в IT',
  preferredTime: 'Вечера',
  sessionType: 'video',
  duration: '1 час',
});

// Отзывы о менторах
const reviews = await MockBackend.mentorReviews.getByMentorId(mentorId);
await MockBackend.mentorReviews.create(mentorId, {
  rating: 5,
  title: 'Отличный ментор!',
  content: 'Очень помог с обучением',
  isAnonymous: false,
});

// Админ-панель
const stats = await MockBackend.admin.getStats();
await MockBackend.admin.updateUserRole(userId, 'Mentor');
```

### API структура

| Модуль | Методы | Описание |
|--------|--------|----------|
| `auth` | `login`, `register`, `logout`, `getCurrentUser`, `updateProfile`, `changePassword` | Аутентификация |
| `users` | `getAll`, `getById`, `search`, `getMentors` | Пользователи |
| `posts` | `getAll`, `create`, `delete`, `like` | Посты |
| `events` | `getAll`, `create`, `register` | Мероприятия |
| `vacancies` | `getAll`, `create`, `updateStatus` | Вакансии |
| `mentorship` | `createApplication`, `getMyApplications`, `updateApplicationStatus` | Менторство |
| `mentorReviews` | `getByMentorId`, `create`, `markHelpful` | Отзывы |
| `admin` | `getAllUsers`, `updateUserRole`, `toggleUserStatus`, `getStats` | Админка |
| `utils` | `clearAll`, `reseed`, `getStorageKeys` | Утилиты |

### Тестовые данные

При первом запуске автоматически создаются:
- **Admin**: `admin@alumni.edu` / `admin123`
- **Пользователи**: `ivan@example.com` / `password123`, `anna@example.com` / `password123`
- Посты, события, вакансии

### Сброс данных

```typescript
// Очистить все данные
MockBackend.utils.clearAll();

// Пересоздать seed-данные
MockBackend.utils.reseed();
```

## 📝 Скрипты

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск dev-сервера |
| `npm run build` | Сборка проекта |
| `npm run type-check` | Проверка TypeScript |
| `npm run lint` | Линтинг ESLint |
| `npm run preview` | Предпросмотр сборки |

## 🤝 Вклад в проект

1. Fork репозитория
2. Создайте ветку (`git checkout -b feature/amazing-feature`)
3. Commit изменения (`git commit -m 'Add amazing feature'`)
4. Push в ветку (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

---

**Примечание:** Приложение работает в двух режимах:
- **Mock-режим** (по умолчанию) — использует localStorage, не требует бэкенда
- **Real-режим** — требует запущенного API-сервера

Для демонстрации и разработки используйте mock-режим. Для продакшена подключите бэкенд, настроив `VITE_API_MODE=real` и `VITE_API_BASE_URL`.
# association-network

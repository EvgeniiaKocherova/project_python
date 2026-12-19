cat << 'EOF' > README.md
# Frontend — Job Interview Platform

Клиентская часть веб-платформы для подготовки к техническим и HR-собеседованиям с ИИ-оценкой ответов.

---

## 1. Стек технологий

* **React 19 + TypeScript** — компонентная архитектура и строгая типизация данных под схему PostgreSQL.
* **Vite** — сборщик и сервер разработки.
* **Tailwind CSS v4** — утилитарная стилизация интерфейса.
* **React Router v7** — клиентская маршрутизация между страницами.
* **Lucide React** — набор векторных иконок.

---

## 2. Структура проекта (`src/frontend/`)

```text
src/frontend/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── main.tsx                     # Точка входа приложения
    ├── index.css                    # Подключение Tailwind CSS
    ├── App.tsx                      # Корневой компонент, роутинг и шапка навигации
    ├── types/
    │   └── database.ts              # TypeScript-интерфейсы и enum-ограничения под БД
    ├── api/
    │   └── mockApi.ts               # Слой работы с API (сейчас: моки на основе 02_insert_data.sql)
    ├── components/
    │   ├── SetupScreen.tsx          # Конструктор параметров собеседования (XOR: профессия / вакансия)
    │   ├── InterviewScreen.tsx      # Экран прохождения вопросов и отображения оценки ИИ
    │   └── ReportScreen.tsx         # Экран итогового отчёта и начисленных баллов
    └── pages/
        ├── LandingPage.tsx          # Главная страница (лендинг)
        ├── AuthPages.tsx            # Страницы входа (/login) и регистрации (/register)
        ├── DashboardPage.tsx        # Личный кабинет со статистикой и историей баллов
        ├── VacanciesPage.tsx        # Управление вакансиями пользователя (MANUAL / HH)
        ├── ProfilePage.tsx          # Редактирование профиля и выбор навыков (Hard/Soft)
        └── InterviewPage.tsx        # Контейнер логики проведения интервью
```

---

## 3. Локальный запуск

1. Перейдите в директорию фронтенда:
   ```bash
   cd src/frontend
   ```
2. Установите зависимости:
   ```bash
   npm install
   ```
3. Запустите сервер разработки:
   ```bash
   npm run dev
   ```
4. Откройте в браузере: `http://localhost:5173`

> **Примечание:** В текущей версии используется автономный слой `src/api/mockApi.ts` с тестовыми данными из `src/database/sql/02_insert_data.sql`. Бэкенд и PostgreSQL для запуска интерфейса не требуются.

---

## 4. Маршруты и функциональность

| URL | Страница | Доступ | Описание |
|---|---|---|---|
| `/` | `LandingPage` | Публичный | Описание платформы, доступные направления, переход ко входу/регистрации. |
| `/login` | `LoginPage` | Публичный | Авторизация пользователя. При успешном входе начисляется +10 баллов (`DAILY_LOGIN`). |
| `/register` | `RegisterPage` | Публичный | Создание аккаунта с выбором имени, уровня (`JUNIOR`/`MIDDLE`/`SENIOR`) и профессии. |
| `/dashboard` | `DashboardPage` | Авторизован | Сводная статистика (`total_points`, пройденные интервью, средний балл), список вакансий и журнал транзакций. |
| `/interview` | `InterviewPage` | Авторизован | Настройка параметров (строгий выбор: профессия ИЛИ вакансия), пошаговые ответы на вопросы, просмотр оценки ИИ и итоговый отчёт. |
| `/vacancies` | `VacanciesPage` | Авторизован | Просмотр сохранённых вакансий и добавление новых (`MANUAL` или `HH`). |
| `/profile` | `ProfilePage` | Авторизован | Изменение имени, уровня опыта, целевой профессии и интерактивный выбор навыков. |

---

## 5. Спецификация для интеграции с Backend (FastAPI)

Для перевода фронтенда с `mockApi.ts` на реальный REST API бэкенду необходимо:

1. **Настроить CORS в `src/backend/app/main.py`:**
   Разрешить запросы с источника `http://localhost:5173`.
2. **Реализовать следующие эндпоинты (согласованы с хранимыми процедурами БД):**

| Действие | Метод и путь | Тело запроса / Параметры | Ожидаемый ответ / Связь с БД |
|---|---|---|---|
| Регистрация | `POST /auth/register` | `email`, `password`, `full_name`, `experience_level`, `target_profession_id` | Создание записей в `users` и `user_profiles`, возврат JWT. |
| Вход | `POST /auth/login` | `email`, `password` | Вызов `register_daily_activity(user_id, 'LOGIN')`, возврат `access_token`. |
| Профиль | `GET /users/me` | Header `Authorization: Bearer <token>` | Данные `user_profiles`, массив навыков (`get_user_skill_names`) и статистика (`get_user_interview_stats`). |
| Обновление профиля | `PATCH /users/me` | `full_name`, `experience_level`, `target_profession_id`, `skills[]` | Обновление `user_profiles` и синхронизация `user_skills`. |
| Справочники | `GET /professions`, `GET /skills` | — | Списки из таблиц `professions` и `skills`. |
| Вакансии | `GET /vacancies`, `POST /vacancies` | `title`, `company_name`, `source_type` (`MANUAL`/`HH`), `description` | Список/создание в `vacancies` + извлечение `vacancy_skills`. |
| Создание интервью | `POST /interviews` | `profession_id` **XOR** `vacancy_id`, `difficulty`, `experience_level`, `interview_mode`, `question_count` | Вызов `create_interview_with_questions()`, возврат `interview_id` и списка `interview_questions`. |
| Отправка ответа | `POST /interview-questions/{id}/answer` | `answer_text` | Вызов `submit_answer()` -> запрос к LLM -> `save_evaluation()`, возврат объекта `Evaluation`. |
| Завершение | `POST /interviews/{id}/complete` | — | Вызов `complete_interview()`, возврат записи из `reports` и начисленных баллов. |
EOF

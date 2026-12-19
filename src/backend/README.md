# Backend — Job Interview Platform

## 1. Технологический стек

Backend разработан на Python 3.12 с использованием:

- **FastAPI** — создание REST API.
- **SQLAlchemy 2.x** — взаимодействие с PostgreSQL через ORM.
- **Pydantic 2** — валидация данных.
- **Alembic** — управление будущими изменениями схемы БД.
- **PyJWT** — работа с JWT-аутентификацией.
- **pwdlib** — безопасное хеширование паролей.
- **pytest** — автоматическое тестирование.
- **Postman** — ручное тестирование REST API.

## 2. Локальная настройка проекта (создание собственного окружения)

1. Проверьте версию python: 
```bash
python --version
```
2. Перейдите в терминале в папку backen:
```bash
cd src/backend
```
3. Создайте собственное окружение и активируйте его:
```bash
py -3.12 -m venv .venv
```
```bash
.\.venv\Scripts\Activate.ps1
```
4. Установите зависимости: 
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## 2. Заполнение собственного .env:
1. создайте файл src\backend\.env 
2. скопируйте туда данные из .env.example
3. для получения JWT_SECRET_KEY=replace_with_a_random_secret выполните команду:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
``` 
полученный результат, соответственно, впишите
!!! Файл .env не должен попадать в Git !!!

## 3. Запуск PostgreSQL

Из корневой папки проекта создать внешний Docker volume:
```bash
docker volume create project_job_interview_postgres_data
```
Запустить PostgreSQL:
```bash
docker compose up -d db
```
Проверить состояние контейнера:
```bash
docker compose ps
```

При первом запуске на пустом volume Docker автоматически выполняет подключённые SQL-скрипты и инициализирует базу данных.

При последующих запусках существующие данные сохраняются.

**Не удалять Docker volume для обычного перезапуска проекта.**

## 4. Подключение backend к PostgreSQL

Backend подключается к PostgreSQL через SQLAlchemy и драйвер Psycopg.

Локальные параметры подключения:
- Host: `localhost`
- Port: `5433`
- Database: `interview_db`
- User: `student`

Пароль берётся из локального файла `.env`.

Для подключения используются:
- `app/core/config.py` — загрузка настроек;
- `app/database/sessions.py` — Engine, SessionLocal и получение сессий;
- `app/database/base.py` — базовый класс SQLAlchemy-моделей.

SQLAlchemy-модели отображают существующую схему БД. Создание таблиц через `Base.metadata.create_all()` не используется.

## 5. SQLAlchemy-модели

SQLAlchemy-модели располагаются в `app/models/` и описывают существующие таблицы PostgreSQL.

Каждая модель наследуется от общего класса `Base`, расположенного в `app/database/base.py`.

Модели не создают новую базу данных и не пересоздают существующие таблицы. Их задача — обеспечить взаимодействие Python-кода с PostgreSQL через ORM.

### Организация моделей

| Файл | Таблицы |
|---|---|
| `user.py` | users, user_profiles, user_skills |
| `catalog.py` | professions, skills, questions, profession_questions, question_skills |
| `vacancy.py` | vacancies, vacancy_skills |
| `interview.py` | interviews, interview_questions, answers |
| `evaluation.py` | evaluations, reports |
| `activity.py` | daily_activity, point_transactions |

### Реализованные модели

В `app/models/user.py` описаны:

- `User` — учётная запись пользователя;
- `UserProfile` — профиль пользователя;
- `UserSkill` — связь пользователей с навыками.

Модели используют SQLAlchemy 2.x с типизированными объявлениями `Mapped` и `mapped_column`.

Связи между моделями описываются через `relationship`, а ограничения внешних ключей соответствуют существующей PostgreSQL-схеме.

В `app/models/catalog.py` описаны модели справочников и связей:

- `Profession` — профессии;
- `Skill` — навыки HARD и SOFT;
- `Question` — банк вопросов;
- `ProfessionQuestion` — связь профессий и вопросов (M:N);
- `QuestionSkill` — связь вопросов и навыков (M:N).

Для таблиц связей используются составные первичные ключи. Ограничения `CheckConstraint` отражают допустимые значения типов навыков, типов вопросов и уровней сложности.

В таблице `questions` не используется прямой внешний ключ на профессию: связь реализована через `profession_questions`.
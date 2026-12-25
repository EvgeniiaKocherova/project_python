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

1. В `app/models/user.py` описаны:

- `User` — учётная запись пользователя;
- `UserProfile` — профиль пользователя;
- `UserSkill` — связь пользователей с навыками.

Модели используют SQLAlchemy 2.x с типизированными объявлениями `Mapped` и `mapped_column`.

Связи между моделями описываются через `relationship`, а ограничения внешних ключей соответствуют существующей PostgreSQL-схеме.

2. В `app/models/catalog.py` описаны модели справочников и связей:

- `Profession` — профессии;
- `Skill` — навыки HARD и SOFT;
- `Question` — банк вопросов;
- `ProfessionQuestion` — связь профессий и вопросов (M:N);
- `QuestionSkill` — связь вопросов и навыков (M:N).

Для таблиц связей используются составные первичные ключи. Ограничения `CheckConstraint` отражают допустимые значения типов навыков, типов вопросов и уровней сложности.

В таблице `questions` не используется прямой внешний ключ на профессию: связь реализована через `profession_questions`.

3. В `app/models/vacancy.py` описаны:
- `Vacancy` — вакансия пользователя;
- `VacancySkill` — связь вакансий с навыками и характеристиками требований.
Для одной вакансии можно указать несколько навыков. Связь между вакансиями и навыками реализована через промежуточную таблицу `vacancy_skills` с составным первичным ключом.

Поддерживаются два источника вакансий: HeadHunter (HH) и ручное добавление (MANUAL). Для навыков предусмотрены тип требования (REQUIRED / OPTIONAL), важность от 1 до 5 и признак извлечения с помощью AI.


4. В `app/models/interview.py` описаны:

- `Interview` — собеседование пользователя;
- `InterviewQuestion` — вопросы конкретного собеседования;
- `Answer` — ответы пользователя.

Для собеседования предусмотрен выбор ровно одного источника: профессии или вакансии. Это правило обеспечивается ограничением `interview_source_check`.

Также предусмотрена проверка согласованности статуса и времени завершения собеседования (`interview_completion_check`).

Модель `InterviewQuestion` хранит снимок текста вопроса, поэтому его содержимое сохраняется даже при удалении исходного вопроса из банка.

Для одного вопроса собеседования допускается не более одного финального ответа. История оценок AI хранится отдельно в таблице `evaluations`.


### Регистрация моделей

Все SQLAlchemy-модели импортируются через файл `app/models/__init__.py`.
Это позволяет централизованно регистрировать модели в `Base.metadata` и обеспечивает корректную настройку связей между ними.

### Проверка моделей

После создания моделей выполнена проверка конфигурации ORM:
```bash
python -c "from sqlalchemy.orm import configure_mappers; import app.models; configure_mappers(); print('All ORM models and relationships configured successfully')"
```

Проверка подтверждает, что SQLAlchemy успешно импортирует модели и настраивает связи между ними.


### Проверка соответствия таблиц

Дополнительно выполнена проверка соответствия SQLAlchemy-моделей таблицам PostgreSQL с использованием SQLAlchemy Inspector.
```bash
python -c "import app.models; from sqlalchemy import inspect; from app.database.base import Base; from app.database.sessions import engine; expected = set(Base.metadata.tables.keys()); actual = set(inspect(engine).get_table_names(schema='public')); print('ORM tables:', len(expected)); print('Database tables:', len(actual)); print('Missing in database:', sorted(expected - actual)); print('Missing in ORM:', sorted(actual - expected)); print('SUCCESS' if expected == actual else 'MISMATCH')"
```

Результат проверки:
- Таблиц в ORM: 17.
- Таблиц в PostgreSQL: 17.
- Отсутствующие в PostgreSQL таблицы: нет.
- Таблицы PostgreSQL без ORM-моделей: нет.

Проверка выполнена без изменения структуры базы данных.

### Проверка столбцов

Выполнена проверка соответствия столбцов SQLAlchemy-моделей существующей базе данных PostgreSQL с использованием SQLAlchemy Inspector.
```bash
python -m scripts.inspect_schema
```
Результаты проверки:
- Все 17 таблиц присутствуют в ORM и PostgreSQL.
- Названия столбцов совпадают.
- Типы данных соответствуют друг другу.
- Признаки NULL/NOT NULL совпадают.

Проверка выполнена без изменения структуры базы данных.

### Проверка ограничений

Для проверки соответствия ограничений SQLAlchemy-моделей структуре PostgreSQL выполнена инспекция ограничений с использованием SQLAlchemy Inspector.
```bash
python -m scripts.inspect_constraints
```
Проверены следующие типы ограничений:
- PRIMARY KEY — первичные ключи;
- FOREIGN KEY — внешние ключи и правила удаления связанных записей;
- UNIQUE — ограничения уникальности;
- CHECK — проверки допустимых значений и бизнес-правил.

Результат проверки:
- Первичные ключи ORM соответствуют PostgreSQL.
- Внешние ключи и правила `ON DELETE` соответствуют PostgreSQL.
- Ограничения уникальности соответствуют PostgreSQL.
- CHECK-ограничения ORM соответствуют ограничениям PostgreSQL.

Расхождений между SQLAlchemy-моделями и ограничениями существующей базы данных не обнаружено.

## Проверка подключения бекенда к постгрес
```bash
python -m uvicorn app.main:app --reload
```


## 6. Конфигурация приложения

Настройки backend вынесены в отдельный модуль `app/core/config.py`.

Для управления конфигурацией используется Pydantic Settings.

Основные параметры приложения и подключения к PostgreSQL хранятся в локальном файле `.env`. Шаблон необходимых переменных представлен в `.env.example`.

Конфигурация включает:
- название приложения и режим отладки;
- параметры подключения к PostgreSQL;
- секретный ключ JWT;
- алгоритм подписи JWT;
- время действия access token.

Формирование строки подключения к PostgreSQL выполняется централизованно через свойство `database_url`.

Секретные значения не хранятся непосредственно в исходном коде и не должны попадать в Git.


## 7. Управление подключениями к базе данных

В `app/database/sessions.py` реализованы:

- `engine` — SQLAlchemy Engine для подключения к PostgreSQL;
- `SessionLocal` — фабрика сессий SQLAlchemy;
- `get_db()` — зависимость FastAPI для получения сессии базы данных.

Для Engine включён параметр `pool_pre_ping=True`, позволяющий проверять соединение перед использованием.

Сессия закрывается после завершения работы endpoint независимо от результата выполнения запроса.



## 8. Безопасность и аутентификация

В `app/core/security.py` реализованы базовые инструменты безопасности:

- хеширование паролей с использованием Argon2 через библиотеку `pwdlib`;
- проверка введённого пароля по сохранённому хешу;
- создание JWT access token;
- проверка подписи и срока действия JWT.

Для работы с JWT используется библиотека PyJWT.

Пароли пользователей не должны храниться в открытом виде. В PostgreSQL сохраняется только результат хеширования.

Модуль безопасности является основой для последующей реализации регистрации, подтверждения электронной почты и авторизации пользователей.



## 9. Pydantic-схемы

Pydantic-схемы располагаются в `app/schemas/` и отвечают за проверку входящих данных и формирование ответов REST API.

В `app/schemas/auth.py` реализованы следующие схемы:

| Схема | Назначение |
|---|---|
| `UserRegister` | Данные регистрации пользователя |
| `UserLogin` | Данные авторизации |
| `TokenResponse` | Ответ с JWT access token |
| `UserResponse` | Основная информация об учётной записи |
| `ProfileResponse` | Данные профиля пользователя, включая личный баланс баллов |
| `EmailVerificationResponse` | Ответ после подтверждения электронной почты |

Для регистрации предусмотрены проверки:
- корректности формата электронной почты;
- длины пароля;
- длины полного имени;
- допустимого уровня подготовки;
- корректности идентификатора целевой профессии.

Допустимые уровни подготовки соответствуют ограничениям PostgreSQL: `JUNIOR`, `MIDDLE`, `SENIOR`.

Схемы аккаунта и профиля разделены в соответствии со структурой таблиц `users` и `user_profiles`.

Поле `total_points` включено в схему собственного профиля. Публичное отображение баллов других пользователей на текущем этапе не предусмотрено.


Используйте данную команду для загрузки сайта (на данном этапе - также возможность потестировать запросы через postman)
```bash
uvicorn app.main:app --reload
```

## 10. Реализованные REST API роутеры

Все роутеры располагаются в `app/routers/` и подключаются в `app/main.py` с настроенным `CORSMiddleware` для работы с фронтендом (`http://localhost:5173`).

| Файл роутера | Префикс / Эндпоинты | Назначение |
|---|---|---|
| `health.py` | `GET /health` | Проверка работоспособности сервера и соединения с PostgreSQL. |
| `auth.py` | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `GET /auth/profile` | Регистрация, авторизация с выдачей JWT, вызов процедуры `register_daily_activity` при входе, получение данных аккаунта и профиля. |
| `points.py` | `GET /points/...` | Получение истории начисления и списания баллов пользователя из таблицы `point_transactions`. |
| `interviews.py` | `POST /interviews`, `POST /interviews/questions/{id}/answer`, `POST /interviews/{id}/complete` | Полный цикл проведения собеседования с вызовами хранимых процедур БД и генерацией/оценкой через ИИ. |

---

## 11. Интеграция с ИИ-сервисом (LLM)

В модуле `app/routers/interviews.py` реализована интеграция с языковой моделью через OpenAI-совместимый SDK (`openai`):

1. **Генерация вопросов (`POST /interviews`):**
   * Вызывается хранимая процедура `CALL create_interview_with_questions(...)` для создания сессии в PostgreSQL.
   * Нейросеть генерирует набор уникальных вопросов под выбранный уровень (`JUNIOR`/`MIDDLE`/`SENIOR`), сложность (`EASY`/`MEDIUM`/`HARD`) и формат (`HARD`/`SOFT`/`MIXED`), обновляя текст вопросов в `interview_questions`.
2. **Оценка ответов (`POST /interviews/questions/{id}/answer`):**
   * Ответ сохраняется через процедуру `CALL submit_answer(...)`.
   * LLM анализирует ответ кандидата и возвращает структурированный JSON (`score`, `correctness`, `completeness`, `clarity`, `feedback`, `strengths`, `weaknesses`).
   * Результат записывается в таблицу `evaluations` через процедуру `CALL save_evaluation(...)`.
3. **Завершение интервью (`POST /interviews/{id}/complete`):**
   * Вызывается процедура `CALL complete_interview(...)`, которая рассчитывает итоговый балл, формирует запись в `reports` и начисляет бонусные баллы на баланс пользователя.

### Дополнительные переменные в `.env` для работы ИИ

```env
LLM_API_KEY=ваш_ключ_api
LLM_BASE_URL=https://pollinations.ai
LLM_MODEL=openai/gpt-5.4-nano
```
-- ============================================================
-- 01 Job Interview Platform — схема PostgreSQL
-- Версия: согласованная схема с M:N профессии-вопросы
-- ============================================================

BEGIN;

-- 1. Пользователи (стартово при регистрации)
CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE
);

-- 2. Справочник профессий
CREATE TABLE professions (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(200) NOT NULL UNIQUE,
    description TEXT NOT NULL
);

-- 3. Hard/Soft Skills
CREATE TABLE skills (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    skill_type  VARCHAR(20) NOT NULL
        CHECK (skill_type IN ('HARD', 'SOFT')),
    description TEXT
);

-- 4. Профиль: 1:1
CREATE TABLE user_profiles (
    user_id             BIGINT PRIMARY KEY
        REFERENCES users(id) ON DELETE CASCADE,
    full_name           VARCHAR(200) NOT NULL,
    experience_level    VARCHAR(20) NOT NULL
        CHECK (experience_level IN ('JUNIOR', 'MIDDLE', 'SENIOR')),
    target_profession_id BIGINT
        REFERENCES professions(id) ON DELETE SET NULL,
    total_points        INTEGER NOT NULL DEFAULT 0
        CHECK (total_points >= 0),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Навыки пользователя (M:N users-skills)
CREATE TABLE user_skills (
    user_id     BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    skill_id    BIGINT NOT NULL
        REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, skill_id)
);

-- 6. Общий банк вопросов (без профессий)
CREATE TABLE questions (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question_text   TEXT NOT NULL,
    question_type   VARCHAR(20) NOT NULL
        CHECK (question_type IN ('HARD', 'SOFT')),
    difficulty      VARCHAR(20) NOT NULL
        CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    expected_answer TEXT NOT NULL,
    explanation     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. Профессии-вопросы (M:N)
CREATE TABLE profession_questions (
    profession_id   BIGINT NOT NULL
        REFERENCES professions(id) ON DELETE CASCADE,
    question_id     BIGINT NOT NULL
        REFERENCES questions(id) ON DELETE CASCADE,
    PRIMARY KEY (profession_id, question_id)
);

-- 8. Вопросы-навыки (M:N)
CREATE TABLE question_skills (
    question_id     BIGINT NOT NULL
        REFERENCES questions(id) ON DELETE CASCADE,
    skill_id        BIGINT NOT NULL
        REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (question_id, skill_id)
);

-- 9. Вакансии пользователей
CREATE TABLE vacancies (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    company_name    VARCHAR(255),
    source_type     VARCHAR(20) NOT NULL
        CHECK (source_type IN ('HH', 'MANUAL')),
    source_url      TEXT,
    description     TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Навыки, извлечённые из вакансии (M:N)
CREATE TABLE vacancy_skills (
    vacancy_id          BIGINT NOT NULL
        REFERENCES vacancies(id) ON DELETE CASCADE,
    skill_id            BIGINT NOT NULL
        REFERENCES skills(id) ON DELETE CASCADE,
    requirement_type    VARCHAR(20) NOT NULL
        CHECK (requirement_type IN ('REQUIRED', 'OPTIONAL')),
    importance          SMALLINT NOT NULL
        CHECK (importance BETWEEN 1 AND 5),
    extracted_by_ai     BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (vacancy_id, skill_id)
);

-- 11. Интервью: ровно один источник — профессия ИЛИ вакансия
CREATE TABLE interviews (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id             BIGINT NOT NULL
                REFERENCES users(id) ON DELETE CASCADE,
    profession_id       BIGINT
                REFERENCES professions(id) ON DELETE RESTRICT,
    vacancy_id          BIGINT
                REFERENCES vacancies(id) ON DELETE RESTRICT,
    difficulty          VARCHAR(20) NOT NULL
                CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    experience_level    VARCHAR(20) NOT NULL
                CHECK (experience_level IN ('JUNIOR', 'MIDDLE', 'SENIOR')),
    interview_mode      VARCHAR(20) NOT NULL
                CHECK (interview_mode IN ('HARD', 'SOFT', 'MIXED')),
    status              VARCHAR(20) NOT NULL DEFAULT 'CREATED'
                CHECK (status IN ('CREATED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    started_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at        TIMESTAMPTZ,
    CONSTRAINT interview_source_check CHECK (
        (profession_id IS NOT NULL AND vacancy_id IS NULL)
        OR
        (profession_id IS NULL AND vacancy_id IS NOT NULL)
    ),
    CONSTRAINT interview_completion_check CHECK (
        (status = 'COMPLETED' AND completed_at IS NOT NULL)
        OR
        (status <> 'COMPLETED' AND completed_at IS NULL)
    )
);

-- 12. Вопросы конкретного интервью
CREATE TABLE interview_questions (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    interview_id        BIGINT NOT NULL
        REFERENCES interviews(id) ON DELETE CASCADE,
    question_id         BIGINT
        REFERENCES questions(id) ON DELETE SET NULL,
    question_text       TEXT NOT NULL,                -- снимок текста на момент интервью
    question_order      INTEGER NOT NULL CHECK (question_order > 0),
    question_type       VARCHAR(20) NOT NULL
        CHECK (question_type IN ('HARD', 'SOFT')),
    UNIQUE (interview_id, question_order)
);

-- 13. Один финальный ответ на один вопрос конкретного интервью
CREATE TABLE answers (
    id                      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    interview_question_id   BIGINT NOT NULL UNIQUE
        REFERENCES interview_questions(id) ON DELETE CASCADE,
    answer_text             TEXT NOT NULL,
    answered_at             TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 14. Оценки AI (история 1:N)
CREATE TABLE evaluations (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    answer_id           BIGINT NOT NULL
        REFERENCES answers(id) ON DELETE CASCADE,
    score               NUMERIC(4, 2) NOT NULL CHECK (score BETWEEN 0 AND 10),
    correctness         NUMERIC(4, 2) CHECK (correctness BETWEEN 0 AND 10),
    completeness        NUMERIC(4, 2) CHECK (completeness BETWEEN 0 AND 10),
    clarity             NUMERIC(4, 2) CHECK (clarity BETWEEN 0 AND 10),
    feedback            TEXT,
    strengths           JSONB NOT NULL DEFAULT '[]'::JSONB
        CHECK (jsonb_typeof(strengths) = 'array'),
    weaknesses          JSONB NOT NULL DEFAULT '[]'::JSONB
        CHECK (jsonb_typeof(weaknesses) = 'array'),
    model_name          VARCHAR(200),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 15. Итоговый отчёт: не более одного отчёта на интервью
CREATE TABLE reports (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    interview_id        BIGINT NOT NULL UNIQUE
        REFERENCES interviews(id) ON DELETE CASCADE,
    overall_score       NUMERIC(4, 2) NOT NULL
        CHECK (overall_score BETWEEN 0 AND 10),
    summary             TEXT,
    recommendations     JSONB NOT NULL DEFAULT '[]'::JSONB
        CHECK (jsonb_typeof(recommendations) = 'array'),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 16. Ежедневная активность
CREATE TABLE daily_activity (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id             BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    activity_date       DATE NOT NULL,
    activity_type       VARCHAR(30) NOT NULL
        CHECK (activity_type IN ('LOGIN', 'INTERVIEW', 'OTHER')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, activity_date, activity_type)
);

-- 17. История начисления/списания баллов
CREATE TABLE point_transactions (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id             BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    points              INTEGER NOT NULL,
    reason              VARCHAR(100) NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Индексы для часто используемых FK и условий поиска
CREATE INDEX idx_user_profiles_target_profession
    ON user_profiles(target_profession_id);
CREATE INDEX idx_user_skills_skill_id
    ON user_skills(skill_id);
CREATE INDEX idx_profession_questions_question_id
    ON profession_questions(question_id);
CREATE INDEX idx_question_skills_skill_id
    ON question_skills(skill_id);
CREATE INDEX idx_vacancies_user_id
    ON vacancies(user_id);
CREATE INDEX idx_vacancy_skills_skill_id
    ON vacancy_skills(skill_id);
CREATE INDEX idx_interviews_user_id
    ON interviews(user_id);
CREATE INDEX idx_interviews_profession_id
    ON interviews(profession_id);
CREATE INDEX idx_interviews_vacancy_id
    ON interviews(vacancy_id);
CREATE INDEX idx_interviews_started_at
    ON interviews(started_at);
CREATE INDEX idx_interview_questions_interview_id
    ON interview_questions(interview_id);
CREATE INDEX idx_evaluations_answer_latest
    ON evaluations(answer_id, created_at DESC, id DESC);
CREATE INDEX idx_point_transactions_user_created
    ON point_transactions(user_id, created_at DESC);
CREATE INDEX idx_daily_activity_user_date
    ON daily_activity(user_id, activity_date);

COMMIT;

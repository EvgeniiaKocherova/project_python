-- ============================================================
-- 03 Job Interview Platform — CRUD-примеры
-- Скрипт демонстрационный: выполнять нужные блоки отдельно.
-- Предполагается, что 01_create_tables.sql и 02_insert_data.sql уже выполнены.
-- ============================================================

-- ============================================================
-- CREATE (INSERT)
-- ============================================================

-- 1. Создать пользователя
INSERT INTO users (email, password_hash)
VALUES ('newuser@example.com', '$2b$12$replace_with_real_bcrypt_hash')
ON CONFLICT (email) DO NOTHING;

-- 2. Создать профиль этому пользователю
INSERT INTO user_profiles (user_id, full_name, experience_level, target_profession_id)
SELECT u.id, 'New User', 'JUNIOR', p.id
FROM users u
CROSS JOIN professions p
WHERE u.email = 'newuser@example.com'
  AND p.name = 'Backend Developer'
ON CONFLICT (user_id) DO UPDATE
SET full_name = EXCLUDED.full_name,
    experience_level = EXCLUDED.experience_level,
    target_profession_id = EXCLUDED.target_profession_id;

-- 3. Добавить пользователю навык Python
INSERT INTO user_skills (user_id, skill_id)
SELECT u.id, s.id
FROM users u
CROSS JOIN skills s
WHERE u.email = 'newuser@example.com'
  AND s.name = 'Python'
ON CONFLICT DO NOTHING;

-- 4. Создать вопрос и сразу связать его с профессией (M:N)
WITH new_question AS (
    INSERT INTO questions
        (question_text, question_type, difficulty, expected_answer, explanation)
    VALUES
        ('What is a Python decorator?', 'HARD', 'HARD',
         'A decorator is a callable that wraps another callable to extend its behavior.',
         'Tests understanding of Python advanced features.')
    RETURNING id
)
INSERT INTO profession_questions (profession_id, question_id)
SELECT p.id, nq.id
FROM new_question nq
CROSS JOIN professions p
WHERE p.name = 'Backend Developer';

-- 5. Связать созданный вопрос с навыком Python
INSERT INTO question_skills (question_id, skill_id)
SELECT q.id, s.id
FROM questions q
CROSS JOIN skills s
WHERE q.question_text = 'What is a Python decorator?'
  AND s.name = 'Python'
ON CONFLICT DO NOTHING;

-- 6. Создать вакансию пользователя
INSERT INTO vacancies (user_id, title, company_name, source_type, source_url, description)
SELECT u.id, 'Python Developer', 'StartupX', 'MANUAL', NULL,
       'Requirements: Python, Django, PostgreSQL. Nice to have: Docker, AWS.'
FROM users u
WHERE u.email = 'newuser@example.com'
  AND NOT EXISTS (
      SELECT 1 FROM vacancies v
      WHERE v.user_id = u.id AND v.title = 'Python Developer'
  );

-- 7. Добавить навык к вакансии
INSERT INTO vacancy_skills (vacancy_id, skill_id, requirement_type, importance, extracted_by_ai)
SELECT v.id, s.id, 'REQUIRED', 5, FALSE
FROM vacancies v
JOIN users u ON u.id = v.user_id
CROSS JOIN skills s
WHERE u.email = 'newuser@example.com'
  AND v.title = 'Python Developer'
  AND s.name = 'Python'
ON CONFLICT (vacancy_id, skill_id) DO UPDATE
SET requirement_type = EXCLUDED.requirement_type,
    importance = EXCLUDED.importance,
    extracted_by_ai = EXCLUDED.extracted_by_ai;

-- 8. Создать интервью по профессии
INSERT INTO interviews
    (user_id, profession_id, vacancy_id, difficulty, experience_level, interview_mode, status)
SELECT u.id, p.id, NULL, 'MEDIUM', 'JUNIOR', 'HARD', 'CREATED'
FROM users u
CROSS JOIN professions p
WHERE u.email = 'newuser@example.com'
  AND p.name = 'Backend Developer';

-- ============================================================
-- READ (SELECT)
-- ============================================================

-- 1. Получить пользователя по email
SELECT id, email, created_at, is_active
FROM users
WHERE email = 'alice@example.com';

-- 2. Получить профиль пользователя с целевой профессией
SELECT up.user_id, up.full_name, up.experience_level,
       p.name AS target_profession, up.total_points, up.updated_at
FROM user_profiles up
LEFT JOIN professions p ON p.id = up.target_profession_id
JOIN users u ON u.id = up.user_id
WHERE u.email = 'alice@example.com';

-- 3. Получить все навыки пользователя
SELECT s.name, s.skill_type
FROM user_skills us
JOIN skills s ON s.id = us.skill_id
JOIN users u ON u.id = us.user_id
WHERE u.email = 'alice@example.com'
ORDER BY s.skill_type, s.name;

-- 4. Получить вопросы для профессии с фильтрацией по сложности
SELECT q.id, q.question_text, q.difficulty, q.question_type
FROM questions q
JOIN profession_questions pq ON pq.question_id = q.id
JOIN professions p ON p.id = pq.profession_id
WHERE p.name = 'Backend Developer'
  AND q.difficulty = 'MEDIUM'
ORDER BY q.question_type, q.id;

-- 5. Получить вакансии пользователя и список навыков каждой вакансии
SELECT v.id, v.title, v.company_name, v.description,
       STRING_AGG(s.name, ', ' ORDER BY s.name) AS skill_names
FROM vacancies v
JOIN users u ON u.id = v.user_id
LEFT JOIN vacancy_skills vs ON vs.vacancy_id = v.id
LEFT JOIN skills s ON s.id = vs.skill_id
WHERE u.email = 'alice@example.com'
GROUP BY v.id, v.title, v.company_name, v.description
ORDER BY v.created_at DESC;

-- ============================================================
-- UPDATE
-- ============================================================

-- 1. Обновить профиль пользователя
UPDATE user_profiles up
SET full_name = 'Alice M. Johnson',
    experience_level = 'MIDDLE'
FROM users u
WHERE u.id = up.user_id
  AND u.email = 'alice@example.com';

-- 2. Начать интервью
UPDATE interviews i
SET status = 'IN_PROGRESS'
FROM users u
WHERE u.id = i.user_id
  AND u.email = 'alice@example.com'
  AND i.status = 'CREATED';

-- 3. Обновить ответ на первый вопрос интервью Alice
UPDATE answers a
SET answer_text = 'Updated answer text here.',
    answered_at = CURRENT_TIMESTAMP
FROM interview_questions iq
JOIN interviews i ON i.id = iq.interview_id
JOIN users u ON u.id = i.user_id
WHERE a.interview_question_id = iq.id
  AND u.email = 'alice@example.com'
  AND iq.question_order = 1;
-- При изменении ответа backend должен запросить новую AI-оценку.
-- Старая запись evaluations остаётся в истории.

-- 4. Изменить целевую профессию пользователя
UPDATE user_profiles up
SET target_profession_id = p.id
FROM users u
CROSS JOIN professions p
WHERE up.user_id = u.id
  AND u.email = 'alice@example.com'
  AND p.name = 'Data Analyst';

-- ============================================================
-- DELETE
-- ============================================================

-- 1. Удалить один навык у пользователя
DELETE FROM user_skills us
USING users u, skills s
WHERE us.user_id = u.id
  AND us.skill_id = s.id
  AND u.email = 'alice@example.com'
  AND s.name = 'Docker';

-- 2. Удалить вакансию, только если на неё не ссылается интервью.
-- Иначе ON DELETE RESTRICT намеренно запретит удаление.
DELETE FROM vacancies v
USING users u
WHERE v.user_id = u.id
  AND u.email = 'newuser@example.com'
  AND v.title = 'Python Developer'
  AND NOT EXISTS (
      SELECT 1 FROM interviews i WHERE i.vacancy_id = v.id
  );

-- 3. Отменить интервью (это UPDATE, а не физическое удаление)
UPDATE interviews
SET status = 'CANCELLED'
WHERE id = (
    SELECT i.id
    FROM interviews i
    JOIN users u ON u.id = i.user_id
    WHERE u.email = 'newuser@example.com'
    ORDER BY i.id DESC
    LIMIT 1
)
AND status IN ('CREATED', 'IN_PROGRESS');

-- 4. Физически удалить отменённое интервью.
-- Дочерние interview_questions, answers, evaluations и reports удалятся каскадно.
DELETE FROM interviews i
USING users u
WHERE i.user_id = u.id
  AND u.email = 'newuser@example.com'
  AND i.status = 'CANCELLED';

-- 5. Удалить все навыки пользователя (например, при очистке профиля)
DELETE FROM user_skills us
USING users u
WHERE us.user_id = u.id
  AND u.email = 'newuser@example.com';

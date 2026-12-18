-- ============================================================
-- 04 Job Interview Platform — сложные SELECT-запросы
-- ============================================================

-- ============================================================
-- 1. JOIN-запросы
-- ============================================================

-- 1.1. Полная информация об интервью пользователя с вопросами,
-- ответами и последней оценкой каждого ответа
SELECT i.id AS interview_id,
       i.status,
       i.difficulty,
       i.interview_mode,
       i.started_at,
       p.name AS profession_name,
       v.title AS vacancy_title,
       iq.question_order,
       iq.question_text,
       iq.question_type,
       a.answer_text,
       latest.score,
       latest.correctness,
       latest.completeness,
       latest.clarity,
       latest.feedback
FROM interviews i
JOIN users u ON u.id = i.user_id
JOIN interview_questions iq ON iq.interview_id = i.id
LEFT JOIN professions p ON p.id = i.profession_id
LEFT JOIN vacancies v ON v.id = i.vacancy_id
LEFT JOIN answers a ON a.interview_question_id = iq.id
LEFT JOIN LATERAL (
    SELECT e.score, e.correctness, e.completeness, e.clarity, e.feedback
    FROM evaluations e
    WHERE e.answer_id = a.id
    ORDER BY e.created_at DESC, e.id DESC
    LIMIT 1
) AS latest ON TRUE
WHERE u.email = 'alice@example.com'
ORDER BY i.id, iq.question_order;

-- 1.2. Все вопросы профессии и навыки, которые они проверяют
SELECT p.name AS profession_name,
       q.id AS question_id,
       q.question_text,
       q.difficulty,
       q.question_type,
       STRING_AGG(s.name, ', ' ORDER BY s.name) AS related_skills
FROM professions p
JOIN profession_questions pq ON pq.profession_id = p.id
JOIN questions q ON q.id = pq.question_id
LEFT JOIN question_skills qs ON qs.question_id = q.id
LEFT JOIN skills s ON s.id = qs.skill_id
WHERE p.name = 'Backend Developer'
GROUP BY p.name, q.id, q.question_text, q.difficulty, q.question_type
ORDER BY q.difficulty, q.id;

-- 1.3. Вакансия с полным набором навыков и типом требования
SELECT v.id AS vacancy_id,
       v.title,
       v.company_name,
       s.name AS skill_name,
       vs.requirement_type,
       vs.importance,
       vs.extracted_by_ai
FROM vacancies v
JOIN users u ON u.id = v.user_id
JOIN vacancy_skills vs ON vs.vacancy_id = v.id
JOIN skills s ON s.id = vs.skill_id
WHERE u.email = 'alice@example.com'
ORDER BY vs.requirement_type, vs.importance DESC, s.name;

-- ============================================================
-- 2. Подзапросы (вложенные SELECT)
-- ============================================================

-- 2.1. Пользователи, у которых балл хотя бы одного отчёта выше среднего
SELECT up.full_name,
       u.email,
       r.overall_score
FROM user_profiles up
JOIN users u ON u.id = up.user_id
JOIN interviews i ON i.user_id = u.id
JOIN reports r ON r.interview_id = i.id
WHERE r.overall_score > (SELECT AVG(overall_score) FROM reports)
ORDER BY r.overall_score DESC;

-- 2.2. Вопросы с наивысшей средней оценкой.
-- При наличии истории берём последнюю оценку каждого ответа, а не все версии.
WITH latest_evaluations AS (
    SELECT DISTINCT ON (e.answer_id)
           e.answer_id, e.score, e.id, e.created_at
    FROM evaluations e
    ORDER BY e.answer_id, e.created_at DESC, e.id DESC
)
SELECT q.id AS question_id,
       q.question_text,
       q.difficulty,
       ROUND(AVG(le.score), 2) AS avg_score,
       COUNT(le.answer_id) AS evaluated_answer_count
FROM questions q
JOIN interview_questions iq ON iq.question_id = q.id
JOIN answers a ON a.interview_question_id = iq.id
JOIN latest_evaluations le ON le.answer_id = a.id
GROUP BY q.id, q.question_text, q.difficulty
HAVING COUNT(le.answer_id) >= 1
ORDER BY avg_score DESC, evaluated_answer_count DESC;

-- 2.3. Навыки, которыми владеет большинство пользователей целевой профессии
SELECT s.name AS skill_name,
       COUNT(DISTINCT us.user_id) AS user_count
FROM skills s
JOIN user_skills us ON us.skill_id = s.id
JOIN user_profiles up ON up.user_id = us.user_id
JOIN professions p ON p.id = up.target_profession_id
WHERE p.name = 'Backend Developer'
GROUP BY p.id, s.id, s.name
HAVING COUNT(DISTINCT us.user_id) > (
    SELECT COUNT(*) / 2.0
    FROM user_profiles up2
    WHERE up2.target_profession_id = p.id
)
ORDER BY user_count DESC, s.name;

-- ============================================================
-- 3. Агрегация
-- ============================================================

-- 3.1. Статистика интервью всех пользователей, включая тех, кто ещё не проходил интервью
SELECT u.email,
       COUNT(i.id) AS total_interviews,
       COUNT(i.id) FILTER (WHERE i.status = 'COMPLETED') AS completed,
       COUNT(i.id) FILTER (WHERE i.status = 'IN_PROGRESS') AS in_progress,
       COUNT(i.id) FILTER (WHERE i.status = 'CANCELLED') AS cancelled,
       ROUND(AVG(r.overall_score) FILTER (WHERE i.status = 'COMPLETED'), 2) AS avg_score
FROM users u
LEFT JOIN interviews i ON i.user_id = u.id
LEFT JOIN reports r ON r.interview_id = i.id
GROUP BY u.id, u.email
ORDER BY total_interviews DESC, u.email;

-- 3.2. Средняя последняя оценка по типам вопросов (HARD/SOFT)
WITH latest_evaluations AS (
    SELECT DISTINCT ON (e.answer_id)
           e.answer_id, e.score, e.correctness, e.completeness, e.clarity
    FROM evaluations e
    ORDER BY e.answer_id, e.created_at DESC, e.id DESC
)
SELECT iq.question_type,
       ROUND(AVG(le.score), 2) AS avg_score,
       ROUND(AVG(le.correctness), 2) AS avg_correctness,
       ROUND(AVG(le.completeness), 2) AS avg_completeness,
       ROUND(AVG(le.clarity), 2) AS avg_clarity,
       COUNT(*) AS evaluated_answers
FROM interview_questions iq
JOIN answers a ON a.interview_question_id = iq.id
JOIN latest_evaluations le ON le.answer_id = a.id
GROUP BY iq.question_type
ORDER BY iq.question_type;

-- 3.3. Распределение вопросов по сложности для каждой профессии (M:N)
SELECT p.name AS profession,
       q.difficulty,
       COUNT(DISTINCT q.id) AS question_count
FROM professions p
JOIN profession_questions pq ON pq.profession_id = p.id
JOIN questions q ON q.id = pq.question_id
GROUP BY p.id, p.name, q.difficulty
ORDER BY p.name, q.difficulty;

-- 3.4. Количество баллов, набранных пользователями за последние 30 дней
SELECT u.email,
       COALESCE(SUM(pt.points), 0) AS points_in_period,
       COUNT(pt.id) AS transactions_count,
       MAX(pt.created_at) AS last_activity
FROM users u
LEFT JOIN point_transactions pt
       ON pt.user_id = u.id
      AND pt.created_at >= CURRENT_TIMESTAMP - INTERVAL '30 days'
GROUP BY u.id, u.email
ORDER BY points_in_period DESC, u.email;

-- ============================================================
-- 4. WHERE с условиями
-- ============================================================

-- 4.1. Вопросы для подготовки по конкретной вакансии:
-- выбираются вопросы, связанные с навыками этой вакансии.
SELECT DISTINCT q.id, q.question_text, q.difficulty, q.question_type
FROM questions q
JOIN question_skills qs ON qs.question_id = q.id
JOIN vacancy_skills vs ON vs.skill_id = qs.skill_id
JOIN vacancies v ON v.id = vs.vacancy_id
WHERE v.title = 'Junior Python Developer'
  AND vs.requirement_type = 'REQUIRED'
  AND q.difficulty IN ('EASY', 'MEDIUM')
ORDER BY q.difficulty, q.id;

-- 4.2. Пользователи, завершившие хотя бы одно интервью с оценкой выше 7
SELECT DISTINCT up.full_name,
       up.experience_level,
       r.overall_score
FROM user_profiles up
JOIN interviews i ON i.user_id = up.user_id
JOIN reports r ON r.interview_id = i.id
WHERE r.overall_score > 7.00
  AND i.status = 'COMPLETED'
ORDER BY r.overall_score DESC;

-- ============================================================
-- 5. Оконные функции
-- ============================================================

-- Рейтинг пользователей по среднему баллу завершённых интервью
SELECT up.full_name,
       u.email,
       ROUND(AVG(r.overall_score), 2) AS avg_score,
       RANK() OVER (ORDER BY AVG(r.overall_score) DESC) AS user_rank
FROM user_profiles up
JOIN users u ON u.id = up.user_id
JOIN interviews i ON i.user_id = u.id
JOIN reports r ON r.interview_id = i.id
WHERE i.status = 'COMPLETED'
GROUP BY up.user_id, up.full_name, u.email
ORDER BY user_rank, u.email;

-- ============================================================
-- 6. EXISTS и NOT EXISTS
-- ============================================================

-- 6.1. Пользователи, у которых НЕТ навыка Python
SELECT up.full_name
FROM user_profiles up
WHERE NOT EXISTS (
    SELECT 1
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = up.user_id
      AND s.name = 'Python'
);

-- 6.2. Вопросы, которые ещё ни разу не встречались в интервью
SELECT q.id, q.question_text
FROM questions q
WHERE NOT EXISTS (
    SELECT 1
    FROM interview_questions iq
    WHERE iq.question_id = q.id
)
ORDER BY q.id;

-- ============================================================
-- 7. Дополнительный запрос с несколькими JOIN и HAVING
-- ============================================================

-- Навыки, которые требуются минимум в двух вакансиях
SELECT s.name AS skill_name,
       COUNT(DISTINCT vs.vacancy_id) AS vacancy_count
FROM skills s
JOIN vacancy_skills vs ON vs.skill_id = s.id
GROUP BY s.id, s.name
HAVING COUNT(DISTINCT vs.vacancy_id) >= 2
ORDER BY vacancy_count DESC, s.name;

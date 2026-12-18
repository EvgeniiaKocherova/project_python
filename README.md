# project_python
Курсовая работа по практикуму по программированию и базам данных. Тема: образовательная веб-платформа для подготовки к техническим интервью

Инструкция по запуску:  
1) Запуск  
cd cd путь\к\project_python\src\database  
Полный сброс (если БД уже запускалась ранее)  
docker compose down -v  
Запуск  
docker compose up -d  
Проверка  
docker compose ps  
docker compose logs db  
2) Структура БД  
Подключение к БД  
docker exec -it job_interview_db psql -U student -d job_interview  
\dt  
\d+ interviews  
\d+ evaluations  
3) CRUD  
-- CREATE  
INSERT INTO users (email, password_hash)  
VALUES ('demo@example.com', 'hash')  
RETURNING id;  
-- READ  
SELECT id, email, created_at FROM users WHERE email = 'alice@example.com';  
-- UPDATE  
UPDATE user_profiles SET experience_level = 'MIDDLE' WHERE user_id = 1;  
-- DELETE  
DELETE FROM user_skills  
WHERE user_id = 1  
AND skill_id = (SELECT id FROM skills WHERE name = 'Docker');  
4) JOIN + WHERE с объединением таблиц(4 таблицы, WHERE объединяет условия по вакансии, типу требования и сложности)  
SELECT DISTINCT q.id, q.question_text, q.difficulty  
FROM questions q  
JOIN question_skills qs ON qs.question_id = q.id  
JOIN vacancy_skills vs ON vs.skill_id = qs.skill_id  
JOIN vacancies v ON v.id = vs.vacancy_id  
WHERE v.title = 'Junior Python Developer'  
AND vs.requirement_type = 'REQUIRED'  
AND q.difficulty IN ('EASY', 'MEDIUM')  
ORDER BY q.difficulty, q.id;  
5)Вложенный SELECT  
SELECT up.full_name, r.overall_score  
FROM user_profiles up  
JOIN users u ON u.id = up.user_id  
JOIN interviews i ON i.user_id = u.id  
JOIN reports r ON r.interview_id = i.id  
WHERE r.overall_score > (SELECT AVG(overall_score) FROM reports);  
NOT EXISTS:  
SELECT q.id, q.question_text  
FROM questions q  
WHERE NOT EXISTS (
SELECT 1 FROM interview_questions iq WHERE iq.question_id = q.id
);  
6) Агрегация(FILTER — агрегация по условию, LEFT JOIN включает пользователей без интервью)  
SELECT u.email,  
COUNT(i.id) AS total,  
COUNT(i.id) FILTER (WHERE i.status = 'COMPLETED') AS completed,  
ROUND(AVG(r.overall_score) FILTER (WHERE i.status = 'COMPLETED'), 2) AS avg_score  
FROM users u  
LEFT JOIN interviews i ON i.user_id = u.id  
LEFT JOIN reports r ON r.interview_id = i.id  
GROUP BY u.id, u.email  
ORDER BY total DESC;  
7) Оконные функции  
SELECT up.full_name,  
ROUND(AVG(r.overall_score), 2) AS avg_score,  
RANK() OVER (ORDER BY AVG(r.overall_score) DESC) AS user_rank  
FROM user_profiles up  
JOIN interviews i ON i.user_id = up.user_id  
JOIN reports r ON r.interview_id = i.id  
WHERE i.status = 'COMPLETED'  
GROUP BY up.user_id, up.full_name;  
8)Функции  
SELECT get_user_avg_score(1);  
SELECT get_user_completed_interviews(1);  
SELECT get_user_skill_names(1);  
SELECT * FROM get_user_interview_stats(1);  
SELECT user_has_skill(1, 'Python');  
9) Триггеры  
9.1)updated_at  
SELECT updated_at FROM user_profiles WHERE user_id = 1;  
UPDATE user_profiles SET full_name = 'Alice Johnson' WHERE user_id = 1;  
SELECT updated_at FROM user_profiles WHERE user_id = 1;  
9.2)Логирование активности при создании интервью  
SELECT COUNT(*) FROM daily_activity  
WHERE user_id = 1 AND activity_type = 'INTERVIEW';  
CALL create_interview_with_questions(1, 1, NULL, 'MEDIUM', 'JUNIOR', 'HARD', 3);  
SELECT COUNT(*) FROM daily_activity  
WHERE user_id = 1 AND activity_type = 'INTERVIEW';  
9.3) Начисление баллов за LOGIN  
SELECT total_points FROM user_profiles WHERE user_id = 1;  
INSERT INTO daily_activity (user_id, activity_date, activity_type)  
VALUES (1, CURRENT_DATE, 'LOGIN');  
SELECT total_points FROM user_profiles WHERE user_id = 1;  
SELECT * FROM point_transactions  
WHERE user_id = 1 ORDER BY created_at DESC LIMIT 1;  
10) Процедуры  
10.1) Создание интервью с подбором вопросов  
CALL create_interview_with_questions(1, 1, NULL, 'MEDIUM', 'JUNIOR', 'HARD', 3);  
SELECT id, status FROM interviews ORDER BY id DESC LIMIT 1;  
SELECT question_order, question_text  
FROM interview_questions  
WHERE interview_id = (SELECT MAX(id) FROM interviews)  
ORDER BY question_order;  
10.2) Сохранение ответа  
(id вопроса из предыдущего запроса)  
CALL submit_answer(<iq_id>, 'Lists are mutable, tuples are immutable...');  
10.3) Сохранение AI-оценки  
CALL save_evaluation(  
<answer_id>, 8.0, 9.0, 7.0, 8.0,  
'Good answer',  
'["Correct"]'::JSONB,  
'["No examples"]'::JSONB,  
'demo-model'  
);  
10.4) Завершение интервью  
(демо-интервью Alice (id=1, статус IN_PROGRESS, все вопросы оценены))  
CALL complete_interview(1);  
SELECT * FROM reports WHERE interview_id = 1;  
SELECT total_points FROM user_profiles WHERE user_id = 1;  
10.5)Ежедневная активность  
CALL register_daily_activity(1, 'OTHER');  
11. Выход  
\q  
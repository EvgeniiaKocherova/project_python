-- ============================================================
-- 02 Job Interview Platform — тестовые данные
-- Запускать один раз после 01_create_tables.sql на пустой схеме.
-- ============================================================

BEGIN;

-- 1. Профессии
INSERT INTO professions (name, description) VALUES
('Backend Developer', 'Server-side development, APIs, databases, microservices'),
('Frontend Developer', 'Client-side development, UI/UX, browser technologies'),
('Data Analyst', 'Data analysis, visualization, statistics, SQL'),
('DevOps Engineer', 'Infrastructure, CI/CD, cloud, monitoring'),
('Fullstack Developer', 'Full web development: both client and server side');

-- 2. Навыки
INSERT INTO skills (name, skill_type, description) VALUES
('Python', 'HARD', 'General-purpose programming language'),
('FastAPI', 'HARD', 'Modern Python web framework'),
('Django', 'HARD', 'High-level Python web framework'),
('PostgreSQL', 'HARD', 'Relational database management system'),
('Docker', 'HARD', 'Containerization platform'),
('REST API', 'HARD', 'Representational State Transfer API design'),
('Git', 'HARD', 'Distributed version control system'),
('Redis', 'HARD', 'In-memory data structure store'),
('Celery', 'HARD', 'Distributed task queue'),
('SQL', 'HARD', 'Structured Query Language'),
('JavaScript', 'HARD', 'Programming language for web'),
('React', 'HARD', 'JavaScript library for building UIs'),
('TypeScript', 'HARD', 'Typed superset of JavaScript'),
('HTML/CSS', 'HARD', 'Web markup and styling'),
('Linux', 'HARD', 'Operating system'),
('CI/CD', 'HARD', 'Continuous Integration / Continuous Delivery'),
('Kubernetes', 'HARD', 'Container orchestration'),
('pandas', 'HARD', 'Python data analysis library'),
('NumPy', 'HARD', 'Python numerical computing library'),
('Machine Learning', 'HARD', 'ML algorithms and frameworks'),
('Communication', 'SOFT', 'Ability to clearly express ideas'),
('Teamwork', 'SOFT', 'Ability to work effectively in a team'),
('Problem Solving', 'SOFT', 'Analytical thinking and solution design'),
('Time Management', 'SOFT', 'Efficient planning and prioritization'),
('Adaptability', 'SOFT', 'Ability to adjust to changing conditions'),
('Leadership', 'SOFT', 'Ability to guide and motivate others');

-- 3. Тестовые пользователи.
-- Хеши ниже являются заглушками для демонстрационных данных, а не рабочими паролями.
INSERT INTO users (email, password_hash) VALUES
('alice@example.com', '$2b$12$LJ3m4ys3Lg0QBo8MwK5fYeH6xYz0QKJxZqZqZqZqZqZqZqZqZqZqZ'),
('bob@example.com',   '$2b$12$KX9r3ys3Lg0QBo8MwK5fYeH6xYz0QKJxZqZqZqZqZqZqZqZqZqZqZ'),
('carol@example.com', '$2b$12$MN5t4ys3Lg0QBo8MwK5fYeH6xYz0QKJxZqZqZqZqZqZqZqZqZqZqZ');

-- 4. Профили
INSERT INTO user_profiles (user_id, full_name, experience_level, target_profession_id)
SELECT u.id, x.full_name, x.experience_level, p.id
FROM (VALUES
    ('alice@example.com', 'Alice Johnson', 'JUNIOR', 'Backend Developer'),
    ('bob@example.com',   'Bob Smith',     'MIDDLE', 'Frontend Developer'),
    ('carol@example.com', 'Carol Davis',   'SENIOR', 'Data Analyst')
) AS x(email, full_name, experience_level, profession_name)
JOIN users u ON u.email = x.email
JOIN professions p ON p.name = x.profession_name;

-- 5. Навыки пользователей
INSERT INTO user_skills (user_id, skill_id)
SELECT u.id, s.id
FROM (VALUES
    ('alice@example.com', 'Python'), ('alice@example.com', 'FastAPI'),
    ('alice@example.com', 'PostgreSQL'), ('alice@example.com', 'Docker'),
    ('alice@example.com', 'Git'),
    ('bob@example.com', 'JavaScript'), ('bob@example.com', 'React'),
    ('bob@example.com', 'TypeScript'), ('bob@example.com', 'HTML/CSS'),
    ('carol@example.com', 'SQL'), ('carol@example.com', 'pandas'),
    ('carol@example.com', 'NumPy'), ('carol@example.com', 'Python')
) AS x(email, skill_name)
JOIN users u ON u.email = x.email
JOIN skills s ON s.name = x.skill_name;

-- 6. Банк вопросов (профессии будут привязаны отдельно, через M:N)
INSERT INTO questions
    (question_text, question_type, difficulty, expected_answer, explanation)
VALUES
('What is the difference between a list and a tuple in Python?', 'HARD', 'EASY',
 'Lists are mutable, tuples are immutable. Lists use [], tuples use (). Tuples can be used as dictionary keys when their elements are hashable.',
 'Basic Python data structures question'),
('Explain the concept of dependency injection in FastAPI.', 'HARD', 'MEDIUM',
 'FastAPI uses Depends() to inject dependencies. It supports decoupling, testability, and reuse of components such as database sessions and authentication checks.',
 'Tests understanding of FastAPI architecture'),
('How does PostgreSQL handle concurrent transactions? Explain MVCC.', 'HARD', 'HARD',
 'PostgreSQL uses Multi-Version Concurrency Control. A transaction sees a consistent snapshot of data according to its isolation level.',
 'Advanced database concept'),
('Describe the REST principles.', 'HARD', 'MEDIUM',
 'REST constraints include client-server, statelessness, cacheability, uniform interface, and layered system. HTTP methods express resource operations.',
 'Core API design concept'),
('What is Docker and how does it differ from a virtual machine?', 'HARD', 'EASY',
 'Containers share the host operating-system kernel, while virtual machines run guest operating systems on virtualized hardware.',
 'Infrastructure basics'),
('What is the Virtual DOM in React?', 'HARD', 'MEDIUM',
 'The Virtual DOM is a lightweight representation of the UI. React uses reconciliation to determine and apply necessary updates.',
 'Core React concept'),
('Explain the difference between let, const, and var in JavaScript.', 'HARD', 'EASY',
 'var is function-scoped; let and const are block-scoped. const prevents reassignment of the binding.',
 'JavaScript fundamentals'),
('What are React Hooks? Name the most common ones.', 'HARD', 'MEDIUM',
 'Hooks let function components use React features such as state and effects. Examples include useState, useEffect, useContext, useRef, useMemo, and useCallback.',
 'Modern React development'),
('What is the difference between WHERE and HAVING in SQL?', 'HARD', 'EASY',
 'WHERE filters rows before grouping; HAVING filters groups after aggregation.',
 'SQL fundamentals'),
('Explain the concept of normalization in databases.', 'HARD', 'MEDIUM',
 '1NF requires atomic values; 2NF removes partial dependencies on a composite key; 3NF removes transitive dependencies between non-key attributes.',
 'Database design theory'),
('What is a pandas DataFrame and how does it differ from a NumPy array?', 'HARD', 'MEDIUM',
 'A DataFrame is a labeled two-dimensional structure that can hold columns of different types. A NumPy array is generally homogeneous.',
 'Data analysis tools'),
('Describe a situation when you had a conflict with a team member. How did you resolve it?', 'SOFT', 'MEDIUM',
 'A good answer describes a real situation, constructive communication, empathy, and the result. The STAR method can help structure it.',
 'Tests communication and conflict resolution'),
('How do you prioritize tasks when you have multiple deadlines?', 'SOFT', 'EASY',
 'A good answer explains how tasks are prioritized, constraints are considered, and stakeholders are informed.',
 'Tests time management'),
('Tell me about a time you had to learn a new technology quickly.', 'SOFT', 'MEDIUM',
 'A good answer describes a learning strategy, resources, practical application, and outcome.',
 'Tests adaptability and learning ability');

-- 7. Связь профессий и вопросов (M:N)
WITH mapping(question_text, profession_name) AS (
    VALUES
    ('What is the difference between a list and a tuple in Python?', 'Backend Developer'),
    ('What is the difference between a list and a tuple in Python?', 'Fullstack Developer'),
    ('Explain the concept of dependency injection in FastAPI.', 'Backend Developer'),
    ('Explain the concept of dependency injection in FastAPI.', 'Fullstack Developer'),
    ('How does PostgreSQL handle concurrent transactions? Explain MVCC.', 'Backend Developer'),
    ('How does PostgreSQL handle concurrent transactions? Explain MVCC.', 'Data Analyst'),
    ('Describe the REST principles.', 'Backend Developer'),
    ('Describe the REST principles.', 'Frontend Developer'),
    ('Describe the REST principles.', 'Fullstack Developer'),
    ('What is Docker and how does it differ from a virtual machine?', 'Backend Developer'),
    ('What is Docker and how does it differ from a virtual machine?', 'DevOps Engineer'),
    ('What is Docker and how does it differ from a virtual machine?', 'Fullstack Developer'),
    ('What is the Virtual DOM in React?', 'Frontend Developer'),
    ('What is the Virtual DOM in React?', 'Fullstack Developer'),
    ('Explain the difference between let, const, and var in JavaScript.', 'Frontend Developer'),
    ('Explain the difference between let, const, and var in JavaScript.', 'Fullstack Developer'),
    ('What are React Hooks? Name the most common ones.', 'Frontend Developer'),
    ('What are React Hooks? Name the most common ones.', 'Fullstack Developer'),
    ('What is the difference between WHERE and HAVING in SQL?', 'Data Analyst'),
    ('What is the difference between WHERE and HAVING in SQL?', 'Backend Developer'),
    ('Explain the concept of normalization in databases.', 'Data Analyst'),
    ('Explain the concept of normalization in databases.', 'Backend Developer'),
    ('What is a pandas DataFrame and how does it differ from a NumPy array?', 'Data Analyst'),
    ('Describe a situation when you had a conflict with a team member. How did you resolve it?', 'Backend Developer'),
    ('Describe a situation when you had a conflict with a team member. How did you resolve it?', 'Frontend Developer'),
    ('Describe a situation when you had a conflict with a team member. How did you resolve it?', 'Fullstack Developer'),
    ('How do you prioritize tasks when you have multiple deadlines?', 'Frontend Developer'),
    ('How do you prioritize tasks when you have multiple deadlines?', 'Fullstack Developer'),
    ('Tell me about a time you had to learn a new technology quickly.', 'Data Analyst'),
    ('Tell me about a time you had to learn a new technology quickly.', 'DevOps Engineer'),
    ('Tell me about a time you had to learn a new technology quickly.', 'Fullstack Developer')
)
INSERT INTO profession_questions (profession_id, question_id)
SELECT p.id, q.id
FROM mapping m
JOIN professions p ON p.name = m.profession_name
JOIN questions q ON q.question_text = m.question_text;

-- 8. Связь вопросов с навыками
WITH mapping(question_text, skill_name) AS (
    VALUES
    ('What is the difference between a list and a tuple in Python?', 'Python'),
    ('Explain the concept of dependency injection in FastAPI.', 'FastAPI'),
    ('How does PostgreSQL handle concurrent transactions? Explain MVCC.', 'PostgreSQL'),
    ('Describe the REST principles.', 'REST API'),
    ('What is Docker and how does it differ from a virtual machine?', 'Docker'),
    ('What is the Virtual DOM in React?', 'React'),
    ('Explain the difference between let, const, and var in JavaScript.', 'JavaScript'),
    ('What are React Hooks? Name the most common ones.', 'React'),
    ('What is the difference between WHERE and HAVING in SQL?', 'SQL'),
    ('Explain the concept of normalization in databases.', 'SQL'),
    ('Explain the concept of normalization in databases.', 'Problem Solving'),
    ('What is a pandas DataFrame and how does it differ from a NumPy array?', 'pandas'),
    ('What is a pandas DataFrame and how does it differ from a NumPy array?', 'NumPy'),
    ('Describe a situation when you had a conflict with a team member. How did you resolve it?', 'Communication'),
    ('How do you prioritize tasks when you have multiple deadlines?', 'Time Management'),
    ('Tell me about a time you had to learn a new technology quickly.', 'Adaptability')
)
INSERT INTO question_skills (question_id, skill_id)
SELECT q.id, s.id
FROM mapping m
JOIN questions q ON q.question_text = m.question_text
JOIN skills s ON s.name = m.skill_name;

-- 9. Вакансии
INSERT INTO vacancies (user_id, title, company_name, source_type, source_url, description)
SELECT u.id, x.title, x.company_name, 'MANUAL', NULL, x.description
FROM (VALUES
    ('alice@example.com', 'Junior Python Developer', 'TechCorp',
     'Requirements: Python, FastAPI, PostgreSQL, Docker, REST API, Git. Nice to have: Redis, Celery.'),
    ('bob@example.com', 'Middle Frontend Developer', 'WebStudio',
     'Requirements: JavaScript, React, TypeScript, HTML/CSS, Git. Nice to have: testing.')
) AS x(email, title, company_name, description)
JOIN users u ON u.email = x.email;

-- 10. Навыки вакансий (пример распознанных требований)
WITH mapping(vacancy_title, skill_name, requirement_type, importance) AS (
    VALUES
    ('Junior Python Developer', 'Python', 'REQUIRED', 5),
    ('Junior Python Developer', 'FastAPI', 'REQUIRED', 4),
    ('Junior Python Developer', 'PostgreSQL', 'REQUIRED', 4),
    ('Junior Python Developer', 'Docker', 'REQUIRED', 3),
    ('Junior Python Developer', 'REST API', 'REQUIRED', 4),
    ('Junior Python Developer', 'Git', 'REQUIRED', 3),
    ('Junior Python Developer', 'Redis', 'OPTIONAL', 2),
    ('Junior Python Developer', 'Celery', 'OPTIONAL', 2),
    ('Middle Frontend Developer', 'JavaScript', 'REQUIRED', 5),
    ('Middle Frontend Developer', 'React', 'REQUIRED', 5),
    ('Middle Frontend Developer', 'TypeScript', 'REQUIRED', 4),
    ('Middle Frontend Developer', 'HTML/CSS', 'REQUIRED', 4),
    ('Middle Frontend Developer', 'Git', 'REQUIRED', 3)
)
INSERT INTO vacancy_skills
    (vacancy_id, skill_id, requirement_type, importance, extracted_by_ai)
SELECT v.id, s.id, m.requirement_type, m.importance, TRUE
FROM mapping m
JOIN vacancies v ON v.title = m.vacancy_title
JOIN skills s ON s.name = m.skill_name;

-- 11. Демонстрационное интервью Alice по профессии Backend Developer
INSERT INTO interviews
    (user_id, profession_id, vacancy_id, difficulty, experience_level, interview_mode, status)
SELECT u.id, p.id, NULL, 'MEDIUM', 'JUNIOR', 'HARD', 'IN_PROGRESS'
FROM users u
CROSS JOIN professions p
WHERE u.email = 'alice@example.com'
  AND p.name = 'Backend Developer';

-- 12. Три вопроса в демонстрационном интервью
WITH target_interview AS (
    SELECT i.id
    FROM interviews i
    JOIN users u ON u.id = i.user_id
    JOIN professions p ON p.id = i.profession_id
    WHERE u.email = 'alice@example.com'
      AND p.name = 'Backend Developer'
      AND i.status = 'IN_PROGRESS'
    ORDER BY i.id
    LIMIT 1
), selected_questions AS (
    SELECT q.id, q.question_text, q.question_type,
           ROW_NUMBER() OVER (ORDER BY q.id)::INTEGER AS question_order
    FROM questions q
    JOIN profession_questions pq ON pq.question_id = q.id
    JOIN professions p ON p.id = pq.profession_id
    WHERE p.name = 'Backend Developer'
      AND q.question_text IN (
          'What is the difference between a list and a tuple in Python?',
          'Explain the concept of dependency injection in FastAPI.',
          'Describe the REST principles.'
      )
)
INSERT INTO interview_questions
    (interview_id, question_id, question_text, question_order, question_type)
SELECT ti.id, sq.id, sq.question_text, sq.question_order, sq.question_type
FROM target_interview ti
CROSS JOIN selected_questions sq;

-- 13. Ответы на демонстрационные вопросы
INSERT INTO answers (interview_question_id, answer_text)
SELECT iq.id,
       CASE iq.question_order
           WHEN 1 THEN 'Lists are mutable and use square brackets, tuples are immutable and use parentheses.'
           WHEN 2 THEN 'Dependency injection in FastAPI is commonly implemented with Depends. It helps reuse dependencies and makes testing easier.'
           WHEN 3 THEN 'REST is an architectural style. It uses a uniform interface, stateless communication and HTTP methods.'
       END
FROM interview_questions iq
JOIN interviews i ON i.id = iq.interview_id
JOIN users u ON u.id = i.user_id
WHERE u.email = 'alice@example.com'
  AND i.status = 'IN_PROGRESS'
  AND iq.question_order BETWEEN 1 AND 3;

-- 14. Первые AI-оценки (повторные оценки этого ответа также разрешены схемой)
INSERT INTO evaluations
    (answer_id, score, correctness, completeness, clarity,
     feedback, strengths, weaknesses, model_name)
SELECT a.id,
       CASE iq.question_order WHEN 1 THEN 8.00 WHEN 2 THEN 6.50 WHEN 3 THEN 7.50 END,
       CASE iq.question_order WHEN 1 THEN 9.00 WHEN 2 THEN 7.00 WHEN 3 THEN 8.00 END,
       CASE iq.question_order WHEN 1 THEN 7.00 WHEN 2 THEN 5.00 WHEN 3 THEN 7.00 END,
       CASE iq.question_order WHEN 1 THEN 8.00 WHEN 2 THEN 7.00 WHEN 3 THEN 7.50 END,
       CASE iq.question_order
           WHEN 1 THEN 'Good answer covering the main points. Could mention tuple use cases.'
           WHEN 2 THEN 'Basic understanding shown but lacks depth. More examples would help.'
           WHEN 3 THEN 'Good general description. Could be more specific about HTTP methods.'
       END,
       CASE iq.question_order
           WHEN 1 THEN '["Correctly identified mutability difference", "Mentioned performance"]'::JSONB
           WHEN 2 THEN '["Knows about Depends function"]'::JSONB
           WHEN 3 THEN '["Correctly defined REST", "Mentioned statelessness"]'::JSONB
       END,
       CASE iq.question_order
           WHEN 1 THEN '["Could mention tuple use cases", "No examples provided"]'::JSONB
           WHEN 2 THEN '["No examples of custom dependencies", "Did not mention testability benefits"]'::JSONB
           WHEN 3 THEN '["Did not list HTTP methods", "No mention of status codes"]'::JSONB
       END,
       'demo-model'
FROM answers a
JOIN interview_questions iq ON iq.id = a.interview_question_id
JOIN interviews i ON i.id = iq.interview_id
JOIN users u ON u.id = i.user_id
WHERE u.email = 'alice@example.com'
  AND i.status = 'IN_PROGRESS'
  AND iq.question_order BETWEEN 1 AND 3;

COMMIT;

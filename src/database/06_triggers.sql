-- ============================================================
-- 06 Job Interview Platform — триггеры
-- Важно: баллы за завершение интервью начисляет только процедура
-- complete_interview(). Здесь повторного начисления за интервью нет.
-- ============================================================

BEGIN;

-- 1. Универсальная функция автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER trg_user_profiles_updated_at
BEFORE UPDATE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_questions_updated_at ON questions;
CREATE TRIGGER trg_questions_updated_at
BEFORE UPDATE ON questions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_vacancies_updated_at ON vacancies;
CREATE TRIGGER trg_vacancies_updated_at
BEFORE UPDATE ON vacancies
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 2. При создании интервью фиксируем активность пользователя.
-- UNIQUE(user_id, activity_date, activity_type) не допускает дублей за день.
CREATE OR REPLACE FUNCTION log_interview_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO daily_activity (user_id, activity_date, activity_type)
    VALUES (NEW.user_id, CURRENT_DATE, 'INTERVIEW')
    ON CONFLICT (user_id, activity_date, activity_type) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_interview_activity ON interviews;
CREATE TRIGGER trg_interview_activity
AFTER INSERT ON interviews
FOR EACH ROW
EXECUTE FUNCTION log_interview_activity();

-- 3. Начисление 10 баллов за первую регистрацию LOGIN за день.
-- Триггер запускается только если строка daily_activity действительно вставлена.
CREATE OR REPLACE FUNCTION award_login_points()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.activity_type = 'LOGIN' THEN
        INSERT INTO point_transactions (user_id, points, reason)
        VALUES (NEW.user_id, 10, 'DAILY_LOGIN');

        UPDATE user_profiles
        SET total_points = total_points + 10
        WHERE user_id = NEW.user_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Profile for user % does not exist', NEW.user_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_award_login_points ON daily_activity;
CREATE TRIGGER trg_award_login_points
AFTER INSERT ON daily_activity
FOR EACH ROW
WHEN (NEW.activity_type = 'LOGIN')
EXECUTE FUNCTION award_login_points();

COMMIT;

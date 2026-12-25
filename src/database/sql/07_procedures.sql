CREATE OR REPLACE PROCEDURE complete_interview(p_interview_id BIGINT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_status VARCHAR(20);
    v_user_id BIGINT;
    v_total_questions INTEGER;
    v_evaluated_questions INTEGER;
    v_overall_score NUMERIC(4, 2);
    v_summary TEXT;
    v_recommendations JSONB;
    v_base_points INTEGER := 50;
    v_bonus_points INTEGER := 0;
    v_total_points INTEGER;
BEGIN
    SELECT i.status, i.user_id
    INTO v_status, v_user_id
    FROM interviews i
    WHERE i.id = p_interview_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Interview with id % not found', p_interview_id;
    END IF;

    IF v_status = 'COMPLETED' THEN
        RAISE EXCEPTION 'Interview % is already completed', p_interview_id;
    END IF;

    IF v_status <> 'IN_PROGRESS' THEN
        RAISE EXCEPTION 'Interview % must be IN_PROGRESS (current status: %)',
            p_interview_id, v_status;
    END IF;

    SELECT COUNT(*)::INTEGER
    INTO v_total_questions
    FROM interview_questions iq
    WHERE iq.interview_id = p_interview_id;

    IF v_total_questions = 0 THEN
        RAISE EXCEPTION 'Interview % has no questions', p_interview_id;
    END IF;

    SELECT COUNT(DISTINCT iq.id)::INTEGER
    INTO v_evaluated_questions
    FROM interview_questions iq
    JOIN answers a ON a.interview_question_id = iq.id
    WHERE iq.interview_id = p_interview_id
      AND EXISTS (
          SELECT 1 FROM evaluations e WHERE e.answer_id = a.id
      );

    IF v_evaluated_questions <> v_total_questions THEN
        RAISE EXCEPTION
            'Cannot complete interview: evaluated answers % of % questions',
            v_evaluated_questions, v_total_questions;
    END IF;

    WITH latest_evaluations AS (
        SELECT DISTINCT ON (e.answer_id)
               e.answer_id, e.score, e.weaknesses, e.created_at, e.id
        FROM evaluations e
        JOIN answers a ON a.id = e.answer_id
        JOIN interview_questions iq ON iq.id = a.interview_question_id
        WHERE iq.interview_id = p_interview_id
        ORDER BY e.answer_id, e.created_at DESC, e.id DESC
    )
    SELECT ROUND(AVG(le.score), 2)::NUMERIC(4, 2)
    INTO v_overall_score
    FROM latest_evaluations le;

    WITH latest_evaluations AS (
        SELECT DISTINCT ON (e.answer_id)
               e.answer_id, e.weaknesses, e.created_at, e.id
        FROM evaluations e
        JOIN answers a ON a.id = e.answer_id
        JOIN interview_questions iq ON iq.id = a.interview_question_id
        WHERE iq.interview_id = p_interview_id
        ORDER BY e.answer_id, e.created_at DESC, e.id DESC
    ), weakness_items AS (
        SELECT jsonb_array_elements_text(le.weaknesses) AS weakness
        FROM latest_evaluations le
    )
    SELECT COALESCE(
               jsonb_agg(DISTINCT weakness ORDER BY weakness),
               '[]'::JSONB
           )
    INTO v_recommendations
    FROM weakness_items;

    v_summary := FORMAT(
        'Interview completed. Score: %s/10. Evaluated: %s/%s questions.',
        v_overall_score, v_evaluated_questions, v_total_questions
    );

    UPDATE interviews
    SET status = 'COMPLETED',
        completed_at = CURRENT_TIMESTAMP
    WHERE id = p_interview_id;

    INSERT INTO reports (interview_id, overall_score, summary, recommendations)
    VALUES (p_interview_id, v_overall_score, v_summary, v_recommendations);

    IF v_overall_score >= 9 THEN
        v_bonus_points := 30;
    ELSIF v_overall_score >= 7 THEN
        v_bonus_points := 15;
    ELSIF v_overall_score >= 5 THEN
        v_bonus_points := 5;
    END IF;

    v_total_points := v_base_points + v_bonus_points;

    INSERT INTO point_transactions (user_id, points, reason)
    VALUES (v_user_id, v_total_points, 'INTERVIEW_COMPLETED');

    UPDATE user_profiles
    SET total_points = total_points + v_total_points
    WHERE user_id = v_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Profile for user % does not exist', v_user_id;
    END IF;

    RAISE NOTICE 'Interview % completed. Score: %. Points awarded: %',
        p_interview_id, v_overall_score, v_total_points;
END;
$$;

CREATE OR REPLACE PROCEDURE register_daily_activity(
    p_user_id BIGINT,
    p_activity_type VARCHAR(30) DEFAULT 'OTHER'
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_activity_id BIGINT;
BEGIN
    IF p_activity_type IS NULL OR p_activity_type NOT IN ('LOGIN', 'INTERVIEW', 'OTHER') THEN
        RAISE EXCEPTION 'Unsupported activity type: %', p_activity_type;
    END IF;

    INSERT INTO daily_activity (user_id, activity_date, activity_type)
    VALUES (p_user_id, CURRENT_DATE, p_activity_type)
    ON CONFLICT (user_id, activity_date, activity_type) DO NOTHING
    RETURNING id INTO v_activity_id;

    IF v_activity_id IS NULL THEN
        RAISE NOTICE 'Activity % already registered for user % today',
            p_activity_type, p_user_id;
        RETURN;
    END IF;

    IF p_activity_type = 'OTHER' THEN
        INSERT INTO point_transactions (user_id, points, reason)
        VALUES (p_user_id, 5, 'DAILY_ACTIVITY');

        UPDATE user_profiles
        SET total_points = total_points + 5
        WHERE user_id = p_user_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Profile for user % does not exist', p_user_id;
        END IF;
    END IF;

    RAISE NOTICE 'Activity % registered for user %', p_activity_type, p_user_id;
END;
$$;

CREATE OR REPLACE PROCEDURE create_interview_with_questions(
    p_user_id BIGINT,
    p_profession_id BIGINT DEFAULT NULL,
    p_vacancy_id BIGINT DEFAULT NULL,
    p_difficulty VARCHAR(20) DEFAULT 'MEDIUM',
    p_experience_level VARCHAR(20) DEFAULT 'JUNIOR',
    p_interview_mode VARCHAR(20) DEFAULT 'HARD',
    p_question_count INTEGER DEFAULT 5
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_interview_id BIGINT;
    v_question_order INTEGER := 0;
    v_rec RECORD;
    v_difficulty_rank INTEGER;
BEGIN
    IF (p_profession_id IS NULL AND p_vacancy_id IS NULL)
       OR (p_profession_id IS NOT NULL AND p_vacancy_id IS NOT NULL) THEN
        RAISE EXCEPTION 'Provide exactly one source: profession_id OR vacancy_id';
    END IF;

    IF p_question_count IS NULL OR p_question_count < 1 OR p_question_count > 50 THEN
        RAISE EXCEPTION 'Question count must be between 1 and 50';
    END IF;

    IF p_difficulty IS NULL OR p_difficulty NOT IN ('EASY', 'MEDIUM', 'HARD') THEN
        RAISE EXCEPTION 'Unsupported difficulty: %', p_difficulty;
    END IF;

    IF p_interview_mode IS NULL OR p_interview_mode NOT IN ('HARD', 'SOFT', 'MIXED') THEN
        RAISE EXCEPTION 'Unsupported interview mode: %', p_interview_mode;
    END IF;

    v_difficulty_rank := CASE p_difficulty
        WHEN 'EASY' THEN 1
        WHEN 'MEDIUM' THEN 2
        WHEN 'HARD' THEN 3
    END;

    IF p_vacancy_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM vacancies v
        WHERE v.id = p_vacancy_id AND v.user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'Vacancy % does not exist or does not belong to user %',
            p_vacancy_id, p_user_id;
    END IF;

    INSERT INTO interviews
        (user_id, profession_id, vacancy_id, difficulty,
         experience_level, interview_mode, status)
    VALUES
        (p_user_id, p_profession_id, p_vacancy_id, p_difficulty,
         p_experience_level, p_interview_mode, 'CREATED')
    RETURNING id INTO v_interview_id;

    IF p_profession_id IS NOT NULL THEN
        FOR v_rec IN
            SELECT q.id, q.question_text, q.question_type
            FROM questions q
            JOIN profession_questions pq ON pq.question_id = q.id
            WHERE pq.profession_id = p_profession_id
              AND (p_interview_mode = 'MIXED' OR q.question_type = p_interview_mode)
              AND CASE q.difficulty
                    WHEN 'EASY' THEN 1
                    WHEN 'MEDIUM' THEN 2
                    WHEN 'HARD' THEN 3
                  END <= v_difficulty_rank
            ORDER BY RANDOM()
            LIMIT p_question_count
        LOOP
            v_question_order := v_question_order + 1;
            INSERT INTO interview_questions
                (interview_id, question_id, question_text, question_order, question_type)
            VALUES
                (v_interview_id, v_rec.id, v_rec.question_text,
                 v_question_order, v_rec.question_type);
        END LOOP;
    ELSE
        FOR v_rec IN
            SELECT q.id, q.question_text, q.question_type,
                   BOOL_OR(vs.requirement_type = 'REQUIRED') AS has_required_skill
            FROM questions q
            JOIN question_skills qs ON qs.question_id = q.id
            JOIN vacancy_skills vs ON vs.skill_id = qs.skill_id
            WHERE vs.vacancy_id = p_vacancy_id
              AND (p_interview_mode = 'MIXED' OR q.question_type = p_interview_mode)
              AND CASE q.difficulty
                    WHEN 'EASY' THEN 1
                    WHEN 'MEDIUM' THEN 2
                    WHEN 'HARD' THEN 3
                  END <= v_difficulty_rank
            GROUP BY q.id, q.question_text, q.question_type
            ORDER BY BOOL_OR(vs.requirement_type = 'REQUIRED') DESC, RANDOM()
            LIMIT p_question_count
        LOOP
            v_question_order := v_question_order + 1;
            INSERT INTO interview_questions
                (interview_id, question_id, question_text, question_order, question_type)
            VALUES
                (v_interview_id, v_rec.id, v_rec.question_text,
                 v_question_order, v_rec.question_type);
        END LOOP;
    END IF;

    IF v_question_order = 0 THEN
        RAISE EXCEPTION 'No questions found for the selected source and parameters';
    END IF;

    UPDATE interviews
    SET status = 'IN_PROGRESS',
        started_at = CURRENT_TIMESTAMP
    WHERE id = v_interview_id;

    RAISE NOTICE 'Interview % created with % questions',
        v_interview_id, v_question_order;
END;
$$;

CREATE OR REPLACE PROCEDURE submit_answer(
    p_interview_question_id BIGINT,
    p_answer_text TEXT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_interview_status VARCHAR(20);
BEGIN
    SELECT i.status
    INTO v_interview_status
    FROM interview_questions iq
    JOIN interviews i ON i.id = iq.interview_id
    WHERE iq.id = p_interview_question_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Interview question % not found', p_interview_question_id;
    END IF;

    IF v_interview_status <> 'IN_PROGRESS' THEN
        RAISE EXCEPTION 'Interview is not in progress (status: %)', v_interview_status;
    END IF;

    IF p_answer_text IS NULL OR BTRIM(p_answer_text) = '' THEN
        RAISE EXCEPTION 'Answer text cannot be empty';
    END IF;

    INSERT INTO answers (interview_question_id, answer_text)
    VALUES (p_interview_question_id, p_answer_text);
END;
$$;

CREATE OR REPLACE PROCEDURE save_evaluation(
    p_answer_id BIGINT,
    p_score NUMERIC,
    p_correctness NUMERIC,
    p_completeness NUMERIC,
    p_clarity NUMERIC,
    p_feedback TEXT,
    p_strengths JSONB,
    p_weaknesses JSONB,
    p_model_name VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_score IS NULL OR p_score NOT BETWEEN 0 AND 10 THEN
        RAISE EXCEPTION 'Score must be between 0 and 10';
    END IF;

    IF p_correctness IS NOT NULL AND p_correctness NOT BETWEEN 0 AND 10 THEN
        RAISE EXCEPTION 'Correctness must be between 0 and 10';
    END IF;
    IF p_completeness IS NOT NULL AND p_completeness NOT BETWEEN 0 AND 10 THEN
        RAISE EXCEPTION 'Completeness must be between 0 and 10';
    END IF;
    IF p_clarity IS NOT NULL AND p_clarity NOT BETWEEN 0 AND 10 THEN
        RAISE EXCEPTION 'Clarity must be between 0 and 10';
    END IF;

    IF p_strengths IS NOT NULL AND jsonb_typeof(p_strengths) <> 'array' THEN
        RAISE EXCEPTION 'Strengths must be a JSON array';
    END IF;
    IF p_weaknesses IS NOT NULL AND jsonb_typeof(p_weaknesses) <> 'array' THEN
        RAISE EXCEPTION 'Weaknesses must be a JSON array';
    END IF;

    INSERT INTO evaluations
        (answer_id, score, correctness, completeness, clarity,
         feedback, strengths, weaknesses, model_name)
    VALUES
        (p_answer_id, p_score, p_correctness, p_completeness, p_clarity,
         p_feedback, COALESCE(p_strengths, '[]'::JSONB),
         COALESCE(p_weaknesses, '[]'::JSONB), p_model_name);
END;
$$;

CREATE OR REPLACE PROCEDURE reset_user_points(p_user_id BIGINT)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM point_transactions
    WHERE user_id = p_user_id;

    UPDATE user_profiles
    SET total_points = 0
    WHERE user_id = p_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Profile for user % does not exist', p_user_id;
    END IF;

    RAISE NOTICE 'Points reset for user % (testing only)', p_user_id;
END;
$$;

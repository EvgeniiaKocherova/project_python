BEGIN;

CREATE OR REPLACE FUNCTION get_user_avg_score(p_user_id BIGINT)
RETURNS NUMERIC(4, 2)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_avg_score NUMERIC(4, 2);
BEGIN
    SELECT ROUND(AVG(r.overall_score), 2)::NUMERIC(4, 2)
    INTO v_avg_score
    FROM reports r
    JOIN interviews i ON i.id = r.interview_id
    WHERE i.user_id = p_user_id
      AND i.status = 'COMPLETED';

    RETURN COALESCE(v_avg_score, 0.00);
END;
$$;

CREATE OR REPLACE FUNCTION get_user_completed_interviews(p_user_id BIGINT)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*)::INTEGER
    INTO v_count
    FROM interviews
    WHERE user_id = p_user_id
      AND status = 'COMPLETED';

    RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION get_user_points(p_user_id BIGINT)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_total INTEGER;
BEGIN
    SELECT COALESCE(SUM(points), 0)::INTEGER
    INTO v_total
    FROM point_transactions
    WHERE user_id = p_user_id;

    RETURN v_total;
END;
$$;

CREATE OR REPLACE FUNCTION get_user_skill_names(p_user_id BIGINT)
RETURNS TEXT[]
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_skill_names TEXT[];
BEGIN
    SELECT ARRAY_AGG(s.name ORDER BY s.name)
    INTO v_skill_names
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = p_user_id;

    RETURN COALESCE(v_skill_names, ARRAY[]::TEXT[]);
END;
$$;

CREATE OR REPLACE FUNCTION count_questions_by_profession(
    p_profession_id BIGINT,
    p_difficulty VARCHAR(20) DEFAULT NULL,
    p_question_type VARCHAR(20) DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(DISTINCT q.id)::INTEGER
    INTO v_count
    FROM profession_questions pq
    JOIN questions q ON q.id = pq.question_id
    WHERE pq.profession_id = p_profession_id
      AND (p_difficulty IS NULL OR q.difficulty = p_difficulty)
      AND (p_question_type IS NULL OR q.question_type = p_question_type);

    RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION get_user_interview_stats(p_user_id BIGINT)
RETURNS TABLE (
    total_interviews BIGINT,
    completed BIGINT,
    in_progress BIGINT,
    avg_score NUMERIC
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
    RETURN QUERY
    SELECT COUNT(i.id) AS total_interviews,
           COUNT(i.id) FILTER (WHERE i.status = 'COMPLETED') AS completed,
           COUNT(i.id) FILTER (WHERE i.status = 'IN_PROGRESS') AS in_progress,
           COALESCE(
               ROUND(AVG(r.overall_score) FILTER (WHERE i.status = 'COMPLETED'), 2),
               0
           ) AS avg_score
    FROM interviews i
    LEFT JOIN reports r ON r.interview_id = i.id
    WHERE i.user_id = p_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION user_has_skill(
    p_user_id BIGINT,
    p_skill_name VARCHAR
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM user_skills us
        JOIN skills s ON s.id = us.skill_id
        WHERE us.user_id = p_user_id
          AND LOWER(s.name) = LOWER(p_skill_name)
    );
$$;

CREATE OR REPLACE FUNCTION get_user_weaknesses(p_user_id BIGINT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_result JSONB;
BEGIN
    WITH latest_evaluations AS (
        SELECT DISTINCT ON (e.answer_id)
               e.answer_id,
               e.weaknesses
        FROM evaluations e
        JOIN answers a ON a.id = e.answer_id
        JOIN interview_questions iq ON iq.id = a.interview_question_id
        JOIN interviews i ON i.id = iq.interview_id
        WHERE i.user_id = p_user_id
          AND i.status = 'COMPLETED'
        ORDER BY e.answer_id, e.created_at DESC, e.id DESC
    ), weakness_items AS (
        SELECT jsonb_array_elements_text(le.weaknesses) AS weakness
        FROM latest_evaluations le
    )
    SELECT COALESCE(
               jsonb_agg(DISTINCT weakness ORDER BY weakness),
               '[]'::JSONB
           )
    INTO v_result
    FROM weakness_items;

    RETURN v_result;
END;
$$;

COMMIT;

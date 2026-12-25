import json
import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from openai import OpenAI
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

load_dotenv()

from app.database.sessions import get_db
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter(prefix="/interviews", tags=["Interviews"])

llm_client = OpenAI(
    api_key=os.getenv("LLM_API_KEY", "dummy"),
    base_url=os.getenv("LLM_BASE_URL", "https://pollinations.ai"),
)

LLM_MODEL = os.getenv("LLM_MODEL", "openai/gpt-5.4-nano")


class StartInterviewRequest(BaseModel):
    profession_id: int | None = None
    vacancy_id: int | None = None
    difficulty: str
    experience_level: str
    interview_mode: str
    question_count: int = 3
    question_source: Literal["DATABASE", "AI"] = "DATABASE"


class AnswerRequest(BaseModel):
    answer_text: str


# ============================================================
# GET: История интервью пользователя
# ============================================================

@router.get("")
def get_interviews(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Возвращает историю интервью текущего пользователя."""

    rows = db.execute(
        text("""
            SELECT
                i.id,
                i.profession_id,
                p.name AS profession_name,
                i.vacancy_id,
                v.title AS vacancy_title,
                i.difficulty,
                i.experience_level,
                i.interview_mode,
                i.status,
                i.started_at,
                i.completed_at,
                r.overall_score
            FROM interviews i
            LEFT JOIN professions p
                ON p.id = i.profession_id
            LEFT JOIN vacancies v
                ON v.id = i.vacancy_id
            LEFT JOIN reports r
                ON r.interview_id = i.id
            WHERE i.user_id = :uid
            ORDER BY i.started_at DESC, i.id DESC
        """),
        {"uid": current_user.id},
    ).mappings().all()

    return [
        {
            **dict(row),
            "overall_score": (
                float(row["overall_score"])
                if row["overall_score"] is not None
                else None
            ),
        }
        for row in rows
    ]


# ============================================================
# GET: Подробности интервью, вопросы, ответы и оценки
# ============================================================

@router.get("/{interview_id}")
def get_interview_details(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Возвращает подробности интервью с ответами и последними оценками."""

    interview = db.execute(
        text("""
            SELECT
                i.id,
                i.profession_id,
                p.name AS profession_name,
                i.vacancy_id,
                v.title AS vacancy_title,
                i.difficulty,
                i.experience_level,
                i.interview_mode,
                i.status,
                i.started_at,
                i.completed_at
            FROM interviews i
            LEFT JOIN professions p
                ON p.id = i.profession_id
            LEFT JOIN vacancies v
                ON v.id = i.vacancy_id
            WHERE i.id = :iid
              AND i.user_id = :uid
        """),
        {
            "iid": interview_id,
            "uid": current_user.id,
        },
    ).mappings().first()

    if interview is None:
        raise HTTPException(
            status_code=404,
            detail="Интервью не найдено",
        )

    questions = db.execute(
        text("""
            SELECT
                iq.id,
                iq.question_order,
                iq.question_text,
                iq.question_type,

                a.answer_text,
                a.answered_at,

                e.score,
                e.correctness,
                e.completeness,
                e.clarity,
                e.feedback,
                e.strengths,
                e.weaknesses,
                e.model_name,
                e.created_at AS evaluation_created_at

            FROM interview_questions iq

            LEFT JOIN answers a
                ON a.interview_question_id = iq.id

            LEFT JOIN LATERAL (
                SELECT
                    ev.score,
                    ev.correctness,
                    ev.completeness,
                    ev.clarity,
                    ev.feedback,
                    ev.strengths,
                    ev.weaknesses,
                    ev.model_name,
                    ev.created_at
                FROM evaluations ev
                WHERE ev.answer_id = a.id
                ORDER BY ev.created_at DESC, ev.id DESC
                LIMIT 1
            ) e ON TRUE

            WHERE iq.interview_id = :iid
            ORDER BY iq.question_order
        """),
        {"iid": interview_id},
    ).mappings().all()

    result_questions = []

    for row in questions:
        question = dict(row)

        for field in (
            "score",
            "correctness",
            "completeness",
            "clarity",
        ):
            if question[field] is not None:
                question[field] = float(question[field])

        result_questions.append(question)

    return {
        "interview": dict(interview),
        "questions": result_questions,
    }


# ============================================================
# GET: Итоговый отчёт интервью
# ============================================================

@router.get("/{interview_id}/report")
def get_interview_report(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Возвращает сохранённый итоговый отчёт интервью."""

    report = db.execute(
        text("""
            SELECT
                r.id,
                r.interview_id,
                r.overall_score,
                r.summary,
                r.recommendations,
                r.created_at
            FROM reports r
            JOIN interviews i
                ON i.id = r.interview_id
            WHERE r.interview_id = :iid
              AND i.user_id = :uid
        """),
        {
            "iid": interview_id,
            "uid": current_user.id,
        },
    ).mappings().first()

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Отчёт не найден",
        )

    result = dict(report)

    if result["overall_score"] is not None:
        result["overall_score"] = float(result["overall_score"])

    return result


# ============================================================
# POST: Создание нового интервью
# ============================================================

@router.post("")
def start_interview(
    data: StartInterviewRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # AI-вопросы по профессии создаём напрямую: этот сценарий не зависит
    # от наличия подходящих вопросов в таблице questions.
    if data.question_source == "AI" and data.profession_id is not None:
        if data.vacancy_id is not None:
            raise HTTPException(
                status_code=422,
                detail="AI question source is available only for profession interviews",
            )

        if not 1 <= data.question_count <= 50:
            raise HTTPException(
                status_code=422,
                detail="Количество вопросов должно быть от 1 до 50",
            )

        profession_exists = db.execute(
            text("SELECT id FROM professions WHERE id = :pid"),
            {"pid": data.profession_id},
        ).first()
        if profession_exists is None:
            raise HTTPException(
                status_code=404,
                detail="Выбранная профессия не найдена",
            )

        prompt = f"""
        Сгенерируй ровно {data.question_count} уникальных вопросов
        для технического или поведенческого собеседования.

        ВАЖНО: ВСЕ ВОПРОСЫ ДОЛЖНЫ БЫТЬ НА РУССКОМ ЯЗЫКЕ.
        Не используй английский язык для формулировок вопросов.
        Общепринятые технические термины, названия технологий,
        языков программирования и инструментов можно оставлять на английском.

        Выбранная профессия (ID): {data.profession_id}.
        Уровень кандидата: {data.experience_level}.
        Сложность: {data.difficulty}.
        Формат собеседования: {data.interview_mode}.

        HARD означает технические вопросы.
        SOFT означает поведенческие вопросы.

        Если формат HARD или SOFT, используй соответствующий тип
        для каждого вопроса.

        Если формат MIXED, включи вопросы обоих типов,
        если количество вопросов не меньше двух.
        Если вопрос только один, выбери любой тип.

        Вопросы должны соответствовать выбранной профессии,
        уровню кандидата и заданной сложности.

        Верни только корректный JSON без Markdown
        в следующей структуре:

        {{"questions": [{{"question_text": "...", "question_type": "HARD"}}]}}

        Верни ровно {data.question_count} вопросов.
        Каждый question_text должен быть непустой строкой на русском языке.
        Каждый question_type должен быть строго HARD или SOFT.
        """

        try:
            ai_resp = llm_client.chat.completions.create(
                model=LLM_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.7,
            )
            content = ai_resp.choices[0].message.content
            if not content:
                raise ValueError("AI returned an empty response")

            ai_questions = json.loads(content).get("questions", [])
            if not isinstance(ai_questions, list) or len(ai_questions) != data.question_count:
                raise ValueError("AI returned an invalid number of questions")

            validated_questions = []
            for item in ai_questions:
                if not isinstance(item, dict):
                    raise ValueError("AI returned an invalid question")

                question_text = item.get("question_text")
                question_type = item.get("question_type")

                if not isinstance(question_text, str) or not question_text.strip():
                    raise ValueError("AI returned an empty question")

                if question_type not in ("HARD", "SOFT"):
                    raise ValueError("AI returned an invalid question type")

                if data.interview_mode in ("HARD", "SOFT"):
                    question_type = data.interview_mode

                validated_questions.append({
                    "question_text": question_text.strip(),
                    "question_type": question_type,
                })

        except Exception:
            raise HTTPException(
                status_code=502,
                detail="Не удалось получить корректные вопросы от AI. Попробуйте ещё раз.",
            )

        try:
            interview_id = db.execute(
                text("""
                    INSERT INTO interviews (
                        user_id, profession_id, vacancy_id, difficulty,
                        experience_level, interview_mode, status
                    )
                    VALUES (
                        :user_id, :profession_id, NULL, :difficulty,
                        :experience_level, :interview_mode, 'IN_PROGRESS'
                    )
                    RETURNING id
                """),
                {
                    "user_id": current_user.id,
                    "profession_id": data.profession_id,
                    "difficulty": data.difficulty,
                    "experience_level": data.experience_level,
                    "interview_mode": data.interview_mode,
                },
            ).scalar_one()

            questions_out = []

            for index, question in enumerate(validated_questions, start=1):
                question_id = db.execute(
                    text("""
                        INSERT INTO interview_questions (
                            interview_id, question_id, question_text,
                            question_order, question_type
                        )
                        VALUES (
                            :interview_id, NULL, :question_text,
                            :question_order, :question_type
                        )
                        RETURNING id
                    """),
                    {
                        "interview_id": interview_id,
                        "question_text": question["question_text"],
                        "question_order": index,
                        "question_type": question["question_type"],
                    },
                ).scalar_one()

                questions_out.append({
                    "id": question_id,
                    "interview_id": interview_id,
                    "question_order": index,
                    "question_text": question["question_text"],
                    "question_type": question["question_type"],
                })

            db.commit()

        except Exception as exc:
            db.rollback()
            raise HTTPException(
                status_code=400,
                detail=f"Не удалось сохранить AI-собеседование: {exc}",
            )

        return {
            "interview_id": interview_id,
            "questions": questions_out,
        }

    # Профессия + DATABASE и сценарий вакансии используют существующую
    # хранимую процедуру создания интервью.
    try:
        db.execute(
            text("""
                CALL create_interview_with_questions(
                    CAST(:user_id AS BIGINT),
                    CAST(:prof_id AS BIGINT),
                    CAST(:vac_id AS BIGINT),
                    CAST(:diff AS VARCHAR),
                    CAST(:exp AS VARCHAR),
                    CAST(:mode AS VARCHAR),
                    CAST(:cnt AS INTEGER)
                )
            """),
            {
                "user_id": current_user.id,
                "prof_id": data.profession_id,
                "vac_id": data.vacancy_id,
                "diff": data.difficulty,
                "exp": data.experience_level,
                "mode": data.interview_mode,
                "cnt": data.question_count,
            },
        )
        db.commit()

    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc))

    interview = db.execute(
        text("""
            SELECT id
            FROM interviews
            WHERE user_id = :uid
            ORDER BY id DESC
            LIMIT 1
        """),
        {"uid": current_user.id},
    ).first()

    if interview is None:
        raise HTTPException(
            status_code=500,
            detail="Не удалось создать интервью",
        )

    rows = db.execute(
        text("""
            SELECT id, question_order, question_text, question_type
            FROM interview_questions
            WHERE interview_id = :iid
            ORDER BY question_order
        """),
        {"iid": interview.id},
    ).mappings().all()

    # Для DATABASE возвращаем исходные вопросы без вызова LLM.
    if data.profession_id is not None and data.vacancy_id is None:
        return {
            "interview_id": interview.id,
            "questions": [
                {
                    "id": row["id"],
                    "interview_id": interview.id,
                    "question_order": row["question_order"],
                    "question_text": row["question_text"],
                    "question_type": row["question_type"],
                }
                for row in rows
            ],
        }

    # Для вакансии оставляем прежнюю логику AI-обработки вопросов.
    prompt = f"""
    Сгенерируй {len(rows)} уникальных вопросов для собеседования
    на русском языке.

    Все формулировки вопросов должны быть на русском языке.
    Общепринятые технические термины и названия технологий
    можно оставлять на английском.

    Уровень: {data.experience_level}.
    Сложность: {data.difficulty}.
    Формат: {data.interview_mode}.

    Верни строго JSON без Markdown:
    {{"questions": [{{"question_text": "...", "question_type": "HARD"}}]}}

    Поле question_type должно быть строго HARD или SOFT.
    """

    ai_resp = llm_client.chat.completions.create(
        model=LLM_MODEL,
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
    )

    ai_questions = json.loads(
        ai_resp.choices[0].message.content
    ).get("questions", [])

    questions_out = []

    for idx, row in enumerate(rows):
        q_text = (
            ai_questions[idx]["question_text"]
            if idx < len(ai_questions)
            else row["question_text"]
        )
        q_type = (
            ai_questions[idx]["question_type"]
            if idx < len(ai_questions)
            else row["question_type"]
        )

        if q_type not in ("HARD", "SOFT"):
            q_type = row["question_type"]

        db.execute(
            text("""
                UPDATE interview_questions
                SET question_text = :qt,
                    question_type = :qtype
                WHERE id = :qid
            """),
            {
                "qt": q_text,
                "qtype": q_type,
                "qid": row["id"],
            },
        )

        questions_out.append({
            "id": row["id"],
            "interview_id": interview.id,
            "question_order": row["question_order"],
            "question_text": q_text,
            "question_type": q_type,
        })

    db.commit()

    return {
        "interview_id": interview.id,
        "questions": questions_out,
    }


@router.post("/questions/{question_id}/answer")
def answer_question(
    question_id: int,
    data: AnswerRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q_row = db.execute(
        text("""
            SELECT iq.question_text
            FROM interview_questions iq
            JOIN interviews i
                ON i.id = iq.interview_id
            WHERE iq.id = :qid
              AND i.user_id = :user_id
        """),
        {
            "qid": question_id,
            "user_id": current_user.id,
        },
    ).first()

    if not q_row:
        raise HTTPException(
            status_code=404,
            detail="Вопрос не найден",
        )

    try:
        db.execute(
            text("""
                CALL submit_answer(
                    CAST(:qid AS BIGINT),
                    CAST(:ans AS TEXT)
                )
            """),
            {
                "qid": question_id,
                "ans": data.answer_text,
            },
        )
        db.commit()

    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc))

    ans_row = db.execute(
        text("""
            SELECT id
            FROM answers
            WHERE interview_question_id = :qid
            ORDER BY id DESC
            LIMIT 1
        """),
        {"qid": question_id},
    ).first()

    if ans_row is None:
        raise HTTPException(
            status_code=500,
            detail="Не удалось сохранить ответ",
        )

    prompt = f"""
    Оцени ответ кандидата на вопрос: "{q_row.question_text}".
    Ответ кандидата: "{data.answer_text}".

    Верни строго JSON без markdown с ключами:
    score (число 0-10),
    correctness (число 0-10),
    completeness (число 0-10),
    clarity (число 0-10),
    feedback (строка на русском без звездочек),
    strengths (список строк),
    weaknesses (список строк).
    """

    ai_resp = llm_client.chat.completions.create(
        model=LLM_MODEL,
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0.3,
    )

    ev = json.loads(
        ai_resp.choices[0].message.content
    )

    db.execute(
        text("""
            CALL save_evaluation(
                CAST(:aid AS BIGINT),
                CAST(:score AS NUMERIC),
                CAST(:corr AS NUMERIC),
                CAST(:comp AS NUMERIC),
                CAST(:clar AS NUMERIC),
                CAST(:fb AS TEXT),
                CAST(:str AS JSONB),
                CAST(:weak AS JSONB),
                CAST(:model AS VARCHAR)
            )
        """),
        {
            "aid": ans_row.id,
            "score": ev["score"],
            "corr": ev["correctness"],
            "comp": ev["completeness"],
            "clar": ev["clarity"],
            "fb": ev["feedback"],
            "str": json.dumps(
                ev.get("strengths", []),
                ensure_ascii=False,
            ),
            "weak": json.dumps(
                ev.get("weaknesses", []),
                ensure_ascii=False,
            ),
            "model": LLM_MODEL,
        },
    )

    db.commit()

    return ev


# ============================================================
# POST: Завершение интервью и формирование отчёта
# ============================================================

@router.post("/{interview_id}/complete")
def finish_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Проверяем, что интервью принадлежит текущему пользователю.
    interview = db.execute(
        text("""
            SELECT id
            FROM interviews
            WHERE id = :iid
              AND user_id = :uid
        """),
        {
            "iid": interview_id,
            "uid": current_user.id,
        },
    ).first()

    if interview is None:
        raise HTTPException(
            status_code=404,
            detail="Интервью не найдено",
        )

    try:
        db.execute(
            text("""
                CALL complete_interview(
                    CAST(:iid AS BIGINT)
                )
            """),
            {"iid": interview_id},
        )
        db.commit()

    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc))

    report = db.execute(
        text("""
            SELECT
                overall_score,
                summary,
                recommendations
            FROM reports
            WHERE interview_id = :iid
        """),
        {"iid": interview_id},
    ).mappings().first()

    if report is None:
        raise HTTPException(
            status_code=500,
            detail="Не удалось сформировать отчёт",
        )

    score = float(report["overall_score"])

    bonus = (
        30 if score >= 9
        else 15 if score >= 7
        else 5 if score >= 5
        else 0
    )

    return {
        "overall_score": score,
        "summary": report["summary"],
        "recommendations": report["recommendations"] or [],
        "points_awarded": 50 + bonus,
    }
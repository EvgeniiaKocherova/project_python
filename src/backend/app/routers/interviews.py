import json
import os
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


class AnswerRequest(BaseModel):
    answer_text: str


@router.post("")
def start_interview(
    data: StartInterviewRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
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
        text("SELECT id FROM interviews WHERE user_id = :uid ORDER BY id DESC LIMIT 1"),
        {"uid": current_user.id},
    ).first()

    rows = db.execute(
        text("""
            SELECT id, question_order, question_text, question_type
            FROM interview_questions
            WHERE interview_id = :iid
            ORDER BY question_order
        """),
        {"iid": interview.id},
    ).mappings().all()

    prompt = f"""
    Сгенерируй {len(rows)} уникальных вопросов для собеседования на русском языке.
    Уровень: {data.experience_level}, сложность: {data.difficulty}, формат: {data.interview_mode}.
    Верни строго JSON без markdown: {{"questions": [{{"question_text": "...", "question_type": "HARD"}}]}}
    Поле question_type должно быть строго "HARD" или "SOFT".
    """
    ai_resp = llm_client.chat.completions.create(
        model=LLM_MODEL,
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
    )
    ai_questions = json.loads(ai_resp.choices[0].message.content).get("questions", [])

    questions_out = []
    for idx, row in enumerate(rows):
        q_text = ai_questions[idx]["question_text"] if idx < len(ai_questions) else row["question_text"]
        q_type = ai_questions[idx]["question_type"] if idx < len(ai_questions) else row["question_type"]
        if q_type not in ("HARD", "SOFT"):
            q_type = row["question_type"]

        db.execute(
            text("UPDATE interview_questions SET question_text = :qt, question_type = :qtype WHERE id = :qid"),
            {"qt": q_text, "qtype": q_type, "qid": row["id"]},
        )
        questions_out.append({
            "id": row["id"],
            "interview_id": interview.id,
            "question_order": row["question_order"],
            "question_text": q_text,
            "question_type": q_type,
        })
    db.commit()
    return {"interview_id": interview.id, "questions": questions_out}


@router.post("/questions/{question_id}/answer")
def answer_question(
    question_id: int,
    data: AnswerRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q_row = db.execute(
        text("SELECT question_text FROM interview_questions WHERE id = :qid"),
        {"qid": question_id},
    ).first()
    if not q_row:
        raise HTTPException(status_code=404, detail="Вопрос не найден")

    try:
        db.execute(
            text("CALL submit_answer(CAST(:qid AS BIGINT), CAST(:ans AS TEXT))"),
            {"qid": question_id, "ans": data.answer_text},
        )
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc))

    ans_row = db.execute(
        text("SELECT id FROM answers WHERE interview_question_id = :qid ORDER BY id DESC LIMIT 1"),
        {"qid": question_id},
    ).first()

    prompt = f"""
    Оцени ответ кандидата на вопрос: "{q_row.question_text}".
    Ответ кандидата: "{data.answer_text}".
    Верни строго JSON без markdown с ключами:
    score (число 0-10), correctness (число 0-10), completeness (число 0-10), clarity (число 0-10),
    feedback (строка на русском без звездочек), strengths (список строк), weaknesses (список строк).
    """
    ai_resp = llm_client.chat.completions.create(
        model=LLM_MODEL,
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0.3,
    )
    ev = json.loads(ai_resp.choices[0].message.content)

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
            "str": json.dumps(ev.get("strengths", []), ensure_ascii=False),
            "weak": json.dumps(ev.get("weaknesses", []), ensure_ascii=False),
            "model": LLM_MODEL,
        },
    )
    db.commit()
    return ev


@router.post("/{interview_id}/complete")
def finish_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        db.execute(
            text("CALL complete_interview(CAST(:iid AS BIGINT))"),
            {"iid": interview_id},
        )
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc))

    report = db.execute(
        text("SELECT overall_score, summary, recommendations FROM reports WHERE interview_id = :iid"),
        {"iid": interview_id},
    ).mappings().first()

    score = float(report["overall_score"])
    bonus = 30 if score >= 9 else (15 if score >= 7 else (5 if score >= 5 else 0))

    return {
        "overall_score": score,
        "summary": report["summary"],
        "recommendations": report["recommendations"] or [],
        "points_awarded": 50 + bonus,
    }

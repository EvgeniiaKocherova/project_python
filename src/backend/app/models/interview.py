from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


if TYPE_CHECKING:
    from app.models.catalog import Profession, Question
    from app.models.user import User
    from app.models.vacancy import Vacancy


class Interview(Base):
    """Собеседование пользователя."""

    __tablename__ = "interviews"

    __table_args__ = (
        CheckConstraint(
            "difficulty IN ('EASY', 'MEDIUM', 'HARD')",
        ),
        CheckConstraint(
            "experience_level IN ('JUNIOR', 'MIDDLE', 'SENIOR')",
        ),
        CheckConstraint(
            "interview_mode IN ('HARD', 'SOFT', 'MIXED')",
        ),
        CheckConstraint(
            "status IN ('CREATED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')",
        ),
        CheckConstraint(
            """
            (profession_id IS NOT NULL AND vacancy_id IS NULL)
            OR
            (profession_id IS NULL AND vacancy_id IS NOT NULL)
            """,
            name="interview_source_check",
        ),
        CheckConstraint(
            """
            (status = 'COMPLETED' AND completed_at IS NOT NULL)
            OR
            (status <> 'COMPLETED' AND completed_at IS NULL)
            """,
            name="interview_completion_check",
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    profession_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("professions.id", ondelete="RESTRICT"),
        nullable=True,
    )
    vacancy_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("vacancies.id", ondelete="RESTRICT"),
        nullable=True,
    )
    difficulty: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    experience_level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    interview_mode: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'CREATED'"),
    )
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    user: Mapped[User] = relationship(
        "User",
    )
    profession: Mapped[Profession | None] = relationship(
        "Profession",
    )
    vacancy: Mapped[Vacancy | None] = relationship(
        "Vacancy",
    )
    interview_questions: Mapped[list[InterviewQuestion]] = relationship(
        back_populates="interview",
        passive_deletes=True,
    )


class InterviewQuestion(Base):
    """Вопрос, включённый в конкретное собеседование."""

    __tablename__ = "interview_questions"

    __table_args__ = (
        CheckConstraint(
            "question_order > 0",
        ),
        CheckConstraint(
            "question_type IN ('HARD', 'SOFT')",
        ),
        UniqueConstraint(
            "interview_id",
            "question_order",
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    interview_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("interviews.id", ondelete="CASCADE"),
        nullable=False,
    )
    question_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("questions.id", ondelete="SET NULL"),
        nullable=True,
    )
    question_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    question_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )
    question_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    interview: Mapped[Interview] = relationship(
        back_populates="interview_questions",
    )
    question: Mapped[Question | None] = relationship(
        "Question",
    )
    answer: Mapped[Answer | None] = relationship(
        back_populates="interview_question",
        uselist=False,
        passive_deletes=True,
    )


class Answer(Base):
    """Ответ пользователя на вопрос собеседования."""

    __tablename__ = "answers"

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    interview_question_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("interview_questions.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    answer_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    answered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    interview_question: Mapped[InterviewQuestion] = relationship(
        back_populates="answer",
    )


Index(
    "idx_interview_questions_interview_id",
    InterviewQuestion.interview_id,
)

Index("idx_interviews_profession_id", Interview.profession_id)
Index("idx_interviews_started_at", Interview.started_at)
Index("idx_interviews_user_id", Interview.user_id)
Index("idx_interviews_vacancy_id", Interview.vacancy_id)

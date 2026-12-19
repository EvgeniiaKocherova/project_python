from __future__ import annotations
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Identity,
    Index,
    Numeric,
    String,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


if TYPE_CHECKING:
    from app.models.interview import Answer, Interview


class Evaluation(Base):
    """
    Оценка ответа пользователя, сформированная ИИ.
    Для одного ответа может храниться несколько оценок.
    """

    __tablename__ = "evaluations"

    __table_args__ = (
        CheckConstraint(
            "score BETWEEN 0 AND 10",
            name="evaluations_score_check",
        ),
        CheckConstraint(
            "correctness BETWEEN 0 AND 10",
            name="evaluations_correctness_check",
        ),
        CheckConstraint(
            "completeness BETWEEN 0 AND 10",
            name="evaluations_completeness_check",
        ),
        CheckConstraint(
            "clarity BETWEEN 0 AND 10",
            name="evaluations_clarity_check",
        ),
        CheckConstraint(
            "jsonb_typeof(strengths) = 'array'",
            name="evaluations_strengths_check",
        ),
        CheckConstraint(
            "jsonb_typeof(weaknesses) = 'array'",
            name="evaluations_weaknesses_check",
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True,
    )

    answer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("answers.id", ondelete="CASCADE"),
        nullable=False,
    )

    score: Mapped[Decimal] = mapped_column(
        Numeric(4, 2),
        nullable=False,
    )

    correctness: Mapped[Decimal | None] = mapped_column(
        Numeric(4, 2),
        nullable=True,
    )

    completeness: Mapped[Decimal | None] = mapped_column(
        Numeric(4, 2),
        nullable=True,
    )

    clarity: Mapped[Decimal | None] = mapped_column(
        Numeric(4, 2),
        nullable=True,
    )

    feedback: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    strengths: Mapped[list[str]] = mapped_column(
        JSONB,
        nullable=False,
        server_default=text("'[]'::jsonb"),
    )

    weaknesses: Mapped[list[str]] = mapped_column(
        JSONB,
        nullable=False,
        server_default=text("'[]'::jsonb"),
    )

    model_name: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
    )

    answer: Mapped[Answer] = relationship("Answer")


class Report(Base):
    """
    Итоговый отчёт по завершённому собеседованию.
    Для одного интервью допускается не более одного отчёта.
    """

    __tablename__ = "reports"

    __table_args__ = (
        CheckConstraint(
            "overall_score BETWEEN 0 AND 10",
            name="reports_overall_score_check",
        ),
        CheckConstraint(
            "jsonb_typeof(recommendations) = 'array'",
            name="reports_recommendations_check",
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True,
    )

    interview_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("interviews.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )

    overall_score: Mapped[Decimal] = mapped_column(
        Numeric(4, 2),
        nullable=False,
    )

    summary: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    recommendations: Mapped[list[str]] = mapped_column(
        JSONB,
        nullable=False,
        server_default=text("'[]'::jsonb"),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
    )

    interview: Mapped[Interview] = relationship("Interview")

Index(
    "idx_evaluations_answer_latest",
    Evaluation.answer_id,
    Evaluation.created_at,
    Evaluation.id,
)
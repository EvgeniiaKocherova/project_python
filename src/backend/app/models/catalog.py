from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


if TYPE_CHECKING:
    from app.models.user import UserSkill


class Profession(Base):
    """Профессия из справочника."""

    __tablename__ = "professions"

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    name: Mapped[str] = mapped_column(
        String(200),
        unique=True,
        nullable=False,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    profession_questions: Mapped[list[ProfessionQuestion]] = relationship(
        back_populates="profession",
        passive_deletes=True,
    )


class Skill(Base):
    """Навык пользователя или требование профессии."""

    __tablename__ = "skills"

    __table_args__ = (
        CheckConstraint(
            "skill_type IN ('HARD', 'SOFT')",
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
    )
    skill_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    user_skills: Mapped[list[UserSkill]] = relationship(
        back_populates="skill",
        passive_deletes=True,
    )
    question_skills: Mapped[list[QuestionSkill]] = relationship(
        back_populates="skill",
        passive_deletes=True,
    )


class Question(Base):
    """Вопрос из банка вопросов."""

    __tablename__ = "questions"

    __table_args__ = (
        CheckConstraint(
            "question_type IN ('HARD', 'SOFT')",
        ),
        CheckConstraint(
            "difficulty IN ('EASY', 'MEDIUM', 'HARD')",
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    question_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    question_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    difficulty: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    expected_answer: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    explanation: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    profession_questions: Mapped[list[ProfessionQuestion]] = relationship(
        back_populates="question",
        passive_deletes=True,
    )
    question_skills: Mapped[list[QuestionSkill]] = relationship(
        back_populates="question",
        passive_deletes=True,
    )


class ProfessionQuestion(Base):
    """Связь профессии с вопросом."""

    __tablename__ = "profession_questions"

    profession_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("professions.id", ondelete="CASCADE"),
        primary_key=True,
    )
    question_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("questions.id", ondelete="CASCADE"),
        primary_key=True,
    )

    profession: Mapped[Profession] = relationship(
        back_populates="profession_questions",
    )
    question: Mapped[Question] = relationship(
        back_populates="profession_questions",
    )


class QuestionSkill(Base):
    """Связь вопроса с проверяемым навыком."""

    __tablename__ = "question_skills"

    question_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("questions.id", ondelete="CASCADE"),
        primary_key=True,
    )
    skill_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("skills.id", ondelete="CASCADE"),
        primary_key=True,
    )

    question: Mapped[Question] = relationship(
        back_populates="question_skills",
    )
    skill: Mapped[Skill] = relationship(
        back_populates="question_skills",
    )


Index(
    "idx_profession_questions_question_id",
    ProfessionQuestion.question_id,
)

Index(
    "idx_question_skills_skill_id",
    QuestionSkill.skill_id,
)
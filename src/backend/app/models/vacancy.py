from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    Index,
    ForeignKey,
    SmallInteger,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.catalog import Skill
    from app.models.user import User


class Vacancy(Base):
    """Вакансия, добавленная пользователем."""

    __tablename__ = "vacancies"

    __table_args__ = (
        CheckConstraint(
            "source_type IN ('HH', 'MANUAL')",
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
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    company_name: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )
    source_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    source_url: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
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

    user: Mapped[User] = relationship(
        "User",
    )
    vacancy_skills: Mapped[list[VacancySkill]] = relationship(
        back_populates="vacancy",
        passive_deletes=True,
    )


class VacancySkill(Base):
    """Навык и уровень требования, извлечённые из вакансии."""

    __tablename__ = "vacancy_skills"

    __table_args__ = (
        CheckConstraint(
            "requirement_type IN ('REQUIRED', 'OPTIONAL')",
        ),
        CheckConstraint(
            "importance BETWEEN 1 AND 5",
        ),
    )

    vacancy_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("vacancies.id", ondelete="CASCADE"),
        primary_key=True,
    )
    skill_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("skills.id", ondelete="CASCADE"),
        primary_key=True,
    )
    requirement_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    importance: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False,
    )
    extracted_by_ai: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("TRUE"),
    )

    vacancy: Mapped[Vacancy] = relationship(
        back_populates="vacancy_skills",
    )
    skill: Mapped[Skill] = relationship(
        "Skill",
    )
    
    
    
Index("idx_vacancies_user_id", Vacancy.user_id)

Index(
    "idx_vacancy_skills_skill_id",
    VacancySkill.skill_id,
)
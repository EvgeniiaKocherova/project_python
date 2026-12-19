from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


if TYPE_CHECKING:
    from app.models.catalog import Profession, Skill


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
    )
    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("TRUE"),
    )

    profile: Mapped[UserProfile | None] = relationship(
        back_populates="user",
        uselist=False,
        passive_deletes=True,
    )
    user_skills: Mapped[list[UserSkill]] = relationship(
        back_populates="user",
        passive_deletes=True,
    )


class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    __table_args__ = (
    CheckConstraint(
        "experience_level IN ('JUNIOR', 'MIDDLE', 'SENIOR')",
        name="user_profiles_experience_level_check",
    ),
    CheckConstraint(
        "total_points >= 0",
        name="user_profiles_total_points_check",
    ),
)

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )
    full_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )
    experience_level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    target_profession_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("professions.id", ondelete="SET NULL"),
        nullable=True,
    )
    total_points: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("0"),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    user: Mapped[User] = relationship(
        back_populates="profile",
    )
    target_profession: Mapped[Profession | None] = relationship(
        "Profession",
    )


class UserSkill(Base):
    __tablename__ = "user_skills"

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )
    skill_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("skills.id", ondelete="CASCADE"),
        primary_key=True,
    )

    user: Mapped[User] = relationship(
        back_populates="user_skills",
    )
    skill: Mapped[Skill] = relationship(
        "Skill",
    )

Index(
    "idx_user_profiles_target_profession",
    UserProfile.target_profession_id,
)

Index(
    "idx_user_skills_skill_id",
    UserSkill.skill_id,
)
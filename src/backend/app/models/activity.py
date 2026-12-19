from __future__ import annotations

from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Identity,
    Index,
    Integer,
    String,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


if TYPE_CHECKING:
    from app.models.user import User


class DailyActivity(Base):
    " Один тип активности можно зарегистрировать один раз за день."
    __tablename__ = "daily_activity"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "activity_date",
            "activity_type",
        ),
        CheckConstraint(
            "activity_type IN ('LOGIN', 'INTERVIEW', 'OTHER')"
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    activity_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    activity_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
    )

    user: Mapped[User] = relationship("User")


class PointTransaction(Base):
    "История начисления и списания баллов пользователя."
    __tablename__ = "point_transactions"

    id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    points: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    reason: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
    )

    user: Mapped[User] = relationship("User")

Index(
    "idx_daily_activity_user_date",
    DailyActivity.user_id,
    DailyActivity.activity_date,
)

Index(
    "idx_point_transactions_user_created",
    PointTransaction.user_id,
    PointTransaction.created_at,
)
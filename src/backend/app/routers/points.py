from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.sessions import get_db
from app.models.activity import PointTransaction
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.points import PointTransactionResponse


router = APIRouter(
    prefix="/points",
    tags=["Points"],
)


@router.get(
    "/history",
    response_model=list[PointTransactionResponse],
)
def get_points_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Возвращает историю операций с баллами текущего пользователя."""

    transactions = db.scalars(
        select(PointTransaction)
        .where(PointTransaction.user_id == current_user.id)
        .order_by(PointTransaction.created_at.desc(), PointTransaction.id.desc())
    ).all()

    return transactions
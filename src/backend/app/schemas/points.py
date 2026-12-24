from datetime import datetime

from pydantic import BaseModel, ConfigDict


class PointTransactionResponse(BaseModel):
    """Одна операция в истории начисления баллов."""

    id: int
    points: int
    reason: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
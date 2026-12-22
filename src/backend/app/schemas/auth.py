
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


ExperienceLevel = Literal["JUNIOR", "MIDDLE", "SENIOR"]


class UserRegister(BaseModel):
    "Данные для регистрации нового пользователя."

    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=200)
    experience_level: ExperienceLevel
    target_profession_id: int | None = Field(
        default=None,
        ge=1,
    )


class UserLogin(BaseModel):
    "Данные для входа в аккаунт."

    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    "Ответ с JWT-токеном."

    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    "Основная информация об аккаунте."


    id: int
    email: EmailStr
    created_at: datetime
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class ProfileResponse(BaseModel):
    "Профиль текущего авторизованного пользователя."

    user_id: int
    full_name: str
    experience_level: ExperienceLevel
    target_profession_id: int | None
    total_points: int
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EmailVerificationResponse(BaseModel):
    "Результат подтверждения электронной почты."

    verified: bool
    message: str

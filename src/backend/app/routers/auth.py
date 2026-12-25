import jwt

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    decode_access_token,
    verify_password,
)
from app.database.sessions import get_db
from app.models.user import User, UserProfile
from app.schemas.auth import (
    ProfileResponse,
    TokenResponse,
    UserLogin,
    UserRegister,
    UserResponse,
)
from app.services.auth_service import (
    EmailAlreadyRegisteredError,
    ProfessionNotFoundError,
    RegistrationConflictError,
    register_user,
)
from app.models.interview import Interview
from app.models.evaluation import Report



router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)

bearer_scheme = HTTPBearer(auto_error=False)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    user_data: UserRegister,
    db: Session = Depends(get_db),
):
    """Регистрирует пользователя и создаёт его профиль."""

    try:
        user, profile = register_user(db, user_data)

    except EmailAlreadyRegisteredError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Пользователь с таким email уже зарегистрирован.",
        )

    except ProfessionNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Указанная профессия не найдена.",
        )

    except RegistrationConflictError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Не удалось выполнить регистрацию.",
        )

    return user


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    user_data: UserLogin,
    db: Session = Depends(get_db),
):
    """Проверяет учётные данные и выдаёт JWT."""

    user = db.scalar(
        select(User).where(User.email == str(user_data.email))
    )

    if user is None or not verify_password(
        user_data.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный email или пароль.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Аккаунт неактивен.",
        )
    
    try:
        db.execute(
            text("CALL register_daily_activity(:user_id, :activity_type)"),
            {
                "user_id": user.id,
                "activity_type": "LOGIN",
            },
        )
        db.commit()

    except Exception:
        db.rollback()
        raise
    
    access_token = create_access_token(subject=str(user.id))

    return TokenResponse(access_token=access_token)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Проверяет JWT и возвращает текущего пользователя."""

    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Необходима авторизация.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = int(payload["sub"])

    except (jwt.InvalidTokenError, KeyError, TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Недействительный или просроченный токен.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.get(User, user_id)

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Пользователь не найден или аккаунт неактивен.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user: User = Depends(get_current_user),
):
    """Возвращает основную информацию о текущем пользователе."""

    return current_user


@router.get("/profile", response_model=ProfileResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.scalar(
        select(UserProfile).where(
            UserProfile.user_id == current_user.id
        )
    )

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Профиль не найден",
        )

    # Количество завершённых собеседований.
    completed_interviews = db.scalar(
        select(func.count(Interview.id)).where(
            Interview.user_id == current_user.id,
            Interview.status == "COMPLETED",
        )
    ) or 0

    # Средний итоговый балл по отчётам.
    avg_score = db.scalar(
        select(func.avg(Report.overall_score))
        .join(
            Interview,
            Report.interview_id == Interview.id,
        )
        .where(
            Interview.user_id == current_user.id,
            Interview.status == "COMPLETED",
        )
    )

    return {
        "user_id": profile.user_id,
        "full_name": profile.full_name,
        "experience_level": profile.experience_level,
        "target_profession_id": profile.target_profession_id,
        "total_points": profile.total_points,
        "completed_interviews": completed_interviews,
        "avg_score": float(avg_score or 0),
        "updated_at": profile.updated_at,
    }

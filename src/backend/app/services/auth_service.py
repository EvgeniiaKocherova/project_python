from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.catalog import Profession
from app.models.user import User, UserProfile
from app.schemas.auth import UserRegister


class EmailAlreadyRegisteredError(Exception):
    """Пользователь с таким email уже существует."""


class ProfessionNotFoundError(Exception):
    """Указанная профессия не найдена."""


class RegistrationConflictError(Exception):
    """Не удалось выполнить регистрацию из-за конфликта в БД."""


def register_user(
    db: Session,
    user_data: UserRegister,
) -> tuple[User, UserProfile]:
    """
    Регистрирует пользователя и создаёт его профиль.

    Обе записи сохраняются в одной транзакции.
    """

    # 1. Проверяем, занят ли email.
    existing_user = db.scalar(
        select(User).where(User.email == str(user_data.email))
    )

    if existing_user is not None:
        raise EmailAlreadyRegisteredError

    # 2. Проверяем существование выбранной профессии.
    if user_data.target_profession_id is not None:
        profession = db.get(
            Profession,
            user_data.target_profession_id,
        )

        if profession is None:
            raise ProfessionNotFoundError

    # 3. Создаём пользователя.
    user = User(
        email=str(user_data.email),
        password_hash=hash_password(user_data.password),
        is_active=True,
    )

    try:
        db.add(user)

        # Получаем сгенерированный user.id,
        # не завершая транзакцию.
        db.flush()

        # 4. Создаём профиль пользователя.
        profile = UserProfile(
            user_id=user.id,
            full_name=user_data.full_name,
            experience_level=user_data.experience_level,
            target_profession_id=user_data.target_profession_id,
        )

        db.add(profile)

        # 5. Сохраняем пользователя и профиль.
        db.commit()

        db.refresh(user)
        db.refresh(profile)

        return user, profile

    except IntegrityError as error:
        db.rollback()

        # Повторно проверяем email на случай,
        # если другой запрос зарегистрировал его одновременно.
        existing_user = db.scalar(
            select(User).where(User.email == str(user_data.email))
        )

        if existing_user is not None:
            raise EmailAlreadyRegisteredError from error

        raise RegistrationConflictError from error

from datetime import datetime, timedelta, timezone
import jwt
from pwdlib import PasswordHash
from app.core.config import settings


password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    "Преобразует обычный пароль в безопасный хеш."
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str,) -> bool:
    "Проверяет соответствие пароля сохранённому хешу."
    return password_hash.verify(plain_password, hashed_password)


def create_access_token(subject: str) -> str:
    "Создаёт JWT access token для пользователя."
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)

    payload = {
        "sub": subject,
        "exp": expire,
    }

    token = jwt.encode(
        payload,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )

    return token


def decode_access_token(token: str) -> dict:
    "Проверяет JWT и возвращает его содержимое."
    payload = jwt.decode(
        token,
        settings.jwt_secret_key,
        algorithms=[settings.jwt_algorithm],
    )
    return payload


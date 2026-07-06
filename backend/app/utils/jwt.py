from datetime import datetime, timedelta
from typing import Any
from jose import JWTError, jwt
from app.config import get_settings

settings = get_settings()


def create_access_token(
    subject: str,
    extra_claims: dict[str, Any] | None = None,
    expires_delta: timedelta | None = None,
) -> str:
    """
    Create a signed JWT access token.

    :param subject:      Usually the user's string-encoded MongoDB ObjectId.
    :param extra_claims: Additional claims merged into the payload (e.g. role).
    :param expires_delta: Override the default expiry from settings.
    :return:             Encoded JWT string.
    """
    expire = datetime.utcnow() + (
        expires_delta
        if expires_delta
        else timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload: dict[str, Any] = {
        "sub": subject,
        "iat": datetime.utcnow(),
        "exp": expire,
        "type": "access",
    }
    if extra_claims:
        payload.update(extra_claims)

    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> dict[str, Any]:
    """
    Decode and verify a JWT access token.

    :raises JWTError: If the token is invalid or expired.
    """
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])


def verify_token(token: str) -> str | None:
    """
    Return the subject (user_id) from a valid token, or None if invalid.
    Useful for soft-failure scenarios; prefer decode_access_token for
    hard-failure with error propagation.
    """
    try:
        payload = decode_access_token(token)
        return payload.get("sub")
    except JWTError:
        return None

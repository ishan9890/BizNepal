"""Password hashing (Argon2id), access tokens, and random one-time tokens."""
import hashlib
import secrets
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from app.core.config import get_settings

_hasher = PasswordHasher()  # Argon2id with the library's recommended parameters


class InvalidToken(Exception):
    """Raised when a token is missing, malformed, expired or badly signed."""


@dataclass(frozen=True)
class TokenClaims:
    user_id: uuid.UUID
    session_id: uuid.UUID


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


# Verified against when an email does not exist, so "unknown email" and
# "wrong password" take about the same time (prevents timing-based user discovery).
DUMMY_HASH = hash_password("timing-equalisation-placeholder")


def new_token() -> str:
    """A 256-bit random token for refresh cookies and email links."""
    return secrets.token_urlsafe(32)


def hash_token(raw: str) -> str:
    """SHA-256 of a random token. Only the hash is stored in the database.

    A fast hash is fine here (unlike passwords) because the tokens are random and
    long, so they cannot be guessed or brute-forced from a leaked hash.
    """
    return hashlib.sha256(raw.encode()).hexdigest()


def _secret() -> str:
    secret = get_settings().jwt_secret
    if len(secret) < 32:
        raise RuntimeError("JWT_SECRET must be set to at least 32 characters in .env")
    return secret


def create_access_token(user_id: uuid.UUID, session_id: uuid.UUID) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "sid": str(session_id),
        "type": "access",
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_token_minutes),
    }
    return jwt.encode(payload, _secret(), algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> TokenClaims:
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            _secret(),
            algorithms=[settings.jwt_algorithm],
            options={"require": ["exp", "sub", "sid"]},
        )
        if payload.get("type") != "access":
            raise InvalidToken("wrong token type")
        return TokenClaims(
            user_id=uuid.UUID(payload["sub"]), session_id=uuid.UUID(payload["sid"])
        )
    except (jwt.PyJWTError, KeyError, ValueError) as exc:
        raise InvalidToken("invalid token") from exc
"""Server-side login sessions with rotating refresh tokens."""
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_token, new_token
from app.models.session import AuthSession
from app.models.user import User

# A previous refresh token used within this many seconds of rotation is treated as a
# harmless race (two tabs refreshing at once), not as theft.
REUSE_GRACE_SECONDS = 10


class InvalidRefreshToken(Exception):
    pass


def create_session(db: Session, user: User, user_agent: str | None) -> tuple[AuthSession, str]:
    now = datetime.now(timezone.utc)
    raw = new_token()
    session = AuthSession(
        user_id=user.id,
        refresh_hash=hash_token(raw),
        user_agent=(user_agent or "")[:255] or None,
        last_used_at=now,
        expires_at=now + timedelta(days=get_settings().refresh_token_days),
    )
    db.add(session)
    db.commit()
    return session, raw


def rotate_session(db: Session, raw_token: str) -> tuple[AuthSession, str]:
    """Exchange a valid refresh token for a new one. Raises InvalidRefreshToken otherwise."""
    now = datetime.now(timezone.utc)
    digest = hash_token(raw_token)
    # FOR UPDATE makes simultaneous refreshes of one session take turns.
    session = db.scalar(
        select(AuthSession).where(AuthSession.refresh_hash == digest).with_for_update()
    )

    if session is None:
        # Not the current token. Is it an OLD token that was already rotated?
        reused = db.scalar(
            select(AuthSession).where(AuthSession.previous_hash == digest).with_for_update()
        )
        if reused is not None and reused.revoked_at is None:
            if (now - reused.last_used_at).total_seconds() > REUSE_GRACE_SECONDS:
                reused.revoked_at = now  # likely stolen token: end the whole session
                db.commit()
        raise InvalidRefreshToken

    if session.revoked_at is not None or session.expires_at <= now:
        raise InvalidRefreshToken
    user = db.get(User, session.user_id)
    if user is None or not user.is_active:
        raise InvalidRefreshToken

    new_raw = new_token()
    session.previous_hash = session.refresh_hash
    session.refresh_hash = hash_token(new_raw)
    session.last_used_at = now
    db.commit()
    return session, new_raw


def revoke_by_refresh_token(db: Session, raw_token: str) -> None:
    db.execute(
        update(AuthSession)
        .where(AuthSession.refresh_hash == hash_token(raw_token), AuthSession.revoked_at.is_(None))
        .values(revoked_at=func.now())
    )
    db.commit()


def revoke_by_id(db: Session, session_id: uuid.UUID) -> None:
    db.execute(
        update(AuthSession)
        .where(AuthSession.id == session_id, AuthSession.revoked_at.is_(None))
        .values(revoked_at=func.now())
    )
    db.commit()


def revoke_all_for_user(db: Session, user_id: uuid.UUID) -> None:
    """Revoke every session of a user. The caller commits (so it can be part of a bigger change)."""
    db.execute(
        update(AuthSession)
        .where(AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None))
        .values(revoked_at=func.now())
    )
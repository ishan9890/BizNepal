"""Single-use tokens for email verification and password reset."""
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.core.security import hash_token, new_token
from app.models.email_token import EmailToken
from app.models.user import User

PURPOSE_VERIFY = "verify_email"
PURPOSE_RESET = "reset_password"

_LIFETIME = {
    PURPOSE_VERIFY: timedelta(hours=24),
    PURPOSE_RESET: timedelta(hours=1),
}


class InvalidEmailToken(Exception):
    pass


def issue_token(db: Session, user: User, purpose: str) -> str:
    """Create a token and return the RAW value to email. Older unused tokens stop working."""
    db.execute(
        update(EmailToken)
        .where(
            EmailToken.user_id == user.id,
            EmailToken.purpose == purpose,
            EmailToken.used_at.is_(None),
        )
        .values(used_at=func.now())
    )
    raw = new_token()
    db.add(
        EmailToken(
            user_id=user.id,
            purpose=purpose,
            token_hash=hash_token(raw),
            expires_at=datetime.now(timezone.utc) + _LIFETIME[purpose],
        )
    )
    db.commit()
    return raw


def consume_token(db: Session, raw: str, purpose: str) -> User:
    """Mark a token used and return its user. The CALLER must commit afterwards."""
    token = db.scalar(
        select(EmailToken)
        .where(EmailToken.token_hash == hash_token(raw), EmailToken.purpose == purpose)
        .with_for_update()  # two simultaneous uses cannot both succeed
    )
    now = datetime.now(timezone.utc)
    if token is None or token.used_at is not None or token.expires_at <= now:
        raise InvalidEmailToken
    user = db.get(User, token.user_id)
    if user is None or not user.is_active:
        raise InvalidEmailToken
    token.used_at = now
    return user
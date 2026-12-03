import uuid
from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.db import get_db
from app.core.security import InvalidToken, decode_access_token
from app.models.business import Membership
from app.models.session import AuthSession
from app.models.user import User

bearer_scheme = HTTPBearer(auto_error=False)


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )


def extract_access_token(
    request: Request, credentials: HTTPAuthorizationCredentials | None
) -> str | None:
    """An explicit Authorization header wins (API clients, tests); otherwise the cookie."""
    if credentials is not None:
        return credentials.credentials
    return request.cookies.get(get_settings().auth_cookie_name)


def get_current_session(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> AuthSession:
    """Valid signature is not enough: the session behind the token must still be active."""
    token = extract_access_token(request, credentials)
    if not token:
        raise _unauthorized()
    try:
        claims = decode_access_token(token)
    except InvalidToken:
        raise _unauthorized()

    session = db.get(AuthSession, claims.session_id)
    now = datetime.now(timezone.utc)
    if (
        session is None
        or session.user_id != claims.user_id
        or session.revoked_at is not None
        or session.expires_at <= now
    ):
        raise _unauthorized()
    return session


def get_current_user(
    session: AuthSession = Depends(get_current_session),
    db: Session = Depends(get_db),
) -> User:
    user = db.get(User, session.user_id)
    if user is None or not user.is_active:
        raise _unauthorized()
    return user


def get_business_membership(
    business_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Membership:
    """The tenancy gate: the caller must belong to this business.

    Non-members get 404, not 403, so the existence of other businesses is not revealed.
    """
    membership = db.scalar(
        select(Membership).where(
            Membership.business_id == business_id, Membership.user_id == user.id
        )
    )
    if membership is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="business not found")
    return membership
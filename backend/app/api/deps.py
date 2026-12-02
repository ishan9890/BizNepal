import uuid

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.db import get_db
from app.core.security import InvalidToken, decode_access_token
from app.models.business import Membership
from app.models.user import User

_bearer = HTTPBearer(auto_error=False)


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    # An explicit Authorization header wins (API clients, tests); otherwise use the cookie.
    if credentials is not None:
        token: str | None = credentials.credentials
    else:
        token = request.cookies.get(get_settings().auth_cookie_name)
    if not token:
        raise _unauthorized()
    try:
        user_id = decode_access_token(token)
    except InvalidToken:
        raise _unauthorized()
    user = db.get(User, user_id)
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
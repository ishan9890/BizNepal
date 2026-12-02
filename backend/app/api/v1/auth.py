from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.db import get_db
from app.core.security import create_access_token
from app.schemas.auth import LoginIn, RegisterIn, TokenOut, UserOut
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(data: RegisterIn, db: Session = Depends(get_db)) -> UserOut:
    try:
        user = auth_service.register_user(
            db, email=data.email, password=data.password, full_name=data.full_name
        )
    except auth_service.EmailAlreadyRegistered:
        raise HTTPException(status.HTTP_409_CONFLICT, detail="email already registered")
    return UserOut.model_validate(user)


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, response: Response, db: Session = Depends(get_db)) -> TokenOut:
    user = auth_service.authenticate(db, email=data.email, password=data.password)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="invalid email or password")

    settings = get_settings()
    token = create_access_token(user.id)
    response.set_cookie(
        key=settings.auth_cookie_name,
        value=token,
        max_age=settings.access_token_minutes * 60,
        httponly=True,  # JavaScript cannot read this cookie
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )
    # The token is also returned for API clients and the /docs page. The web app ignores it.
    return TokenOut(access_token=token)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout() -> Response:
    """Remove the session cookie. (Real server-side revocation arrives with sessions in 1E.)"""
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    response.delete_cookie(get_settings().auth_cookie_name, path="/")
    return response
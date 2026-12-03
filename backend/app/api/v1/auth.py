from datetime import datetime, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import bearer_scheme, extract_access_token, get_current_user
from app.core.config import get_settings
from app.core.db import get_db
from app.core.ratelimit import client_ip, enforce
from app.core.security import (
    InvalidToken,
    create_access_token,
    decode_access_token,
    hash_password,
)
from app.models.user import User
from app.schemas.auth import (
    ForgotIn,
    LoginIn,
    MessageOut,
    RegisterIn,
    ResetIn,
    TokenIn,
    TokenOut,
    UserOut,
)
from app.services import auth_service, email_token_service, mail_service, session_service

router = APIRouter(prefix="/auth", tags=["auth"])

# The refresh cookie is only ever sent to auth endpoints, never to the rest of the API.
REFRESH_COOKIE_PATH = "/api/v1/auth"


def _set_session_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        key=settings.auth_cookie_name,
        value=access_token,
        max_age=settings.access_token_minutes * 60,
        httponly=True,  # JavaScript cannot read these cookies
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )
    response.set_cookie(
        key=settings.refresh_cookie_name,
        value=refresh_token,
        max_age=settings.refresh_token_days * 86400,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path=REFRESH_COOKIE_PATH,
    )


def _clear_session_cookies(response: Response) -> None:
    settings = get_settings()
    response.delete_cookie(settings.auth_cookie_name, path="/")
    response.delete_cookie(settings.refresh_cookie_name, path=REFRESH_COOKIE_PATH)


# ---------------------------------------------------------------- registration / login


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(
    data: RegisterIn,
    request: Request,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
) -> UserOut:
    enforce(f"register:ip:{client_ip(request)}", 20, 3600)
    try:
        user = auth_service.register_user(
            db, email=data.email, password=data.password, full_name=data.full_name
        )
    except auth_service.EmailAlreadyRegistered:
        raise HTTPException(status.HTTP_409_CONFLICT, detail="email already registered")

    raw = email_token_service.issue_token(db, user, email_token_service.PURPOSE_VERIFY)
    background.add_task(mail_service.send_verification_email, user.email, user.full_name, raw)
    return UserOut.model_validate(user)


@router.post("/login", response_model=TokenOut)
def login(
    data: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)
) -> TokenOut:
    email = data.email.strip().lower()
    enforce(f"login:ip:{client_ip(request)}", 60, 900)
    enforce(f"login:email:{email}", 10, 900)

    user = auth_service.authenticate(db, email=email, password=data.password)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="invalid email or password")

    session, refresh_token = session_service.create_session(
        db, user, request.headers.get("user-agent")
    )
    access_token = create_access_token(user.id, session.id)
    _set_session_cookies(response, access_token, refresh_token)
    # The token is also returned for API clients and the /docs page. The web app ignores it.
    return TokenOut(access_token=access_token)


@router.post("/refresh", response_model=TokenOut)
def refresh(request: Request, response: Response, db: Session = Depends(get_db)) -> TokenOut:
    raw = request.cookies.get(get_settings().refresh_cookie_name)
    if not raw:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="not authenticated")
    try:
        session, new_refresh = session_service.rotate_session(db, raw)
    except session_service.InvalidRefreshToken:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="not authenticated")

    access_token = create_access_token(session.user_id, session.id)
    _set_session_cookies(response, access_token, new_refresh)
    return TokenOut(access_token=access_token)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Response:
    """End this session on the server and remove the cookies. Always succeeds."""
    refresh_raw = request.cookies.get(get_settings().refresh_cookie_name)
    if refresh_raw:
        session_service.revoke_by_refresh_token(db, refresh_raw)

    access = extract_access_token(request, credentials)
    if access:
        try:
            claims = decode_access_token(access)
        except InvalidToken:
            pass
        else:
            session_service.revoke_by_id(db, claims.session_id)

    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    _clear_session_cookies(response)
    return response


@router.post("/logout-all", status_code=status.HTTP_204_NO_CONTENT)
def logout_all(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Response:
    """End every session of the current user, on all devices."""
    session_service.revoke_all_for_user(db, user.id)
    db.commit()
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    _clear_session_cookies(response)
    return response


# ---------------------------------------------------------------- email verification


@router.post("/verify-email", response_model=MessageOut)
def verify_email(data: TokenIn, db: Session = Depends(get_db)) -> MessageOut:
    try:
        user = email_token_service.consume_token(
            db, data.token, email_token_service.PURPOSE_VERIFY
        )
    except email_token_service.InvalidEmailToken:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="invalid or expired link")
    if user.email_verified_at is None:
        user.email_verified_at = datetime.now(timezone.utc)
    db.commit()
    return MessageOut(message="email verified")


@router.post(
    "/resend-verification", response_model=MessageOut, status_code=status.HTTP_202_ACCEPTED
)
def resend_verification(
    background: BackgroundTasks,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageOut:
    if user.email_verified_at is not None:
        return MessageOut(message="email already verified")
    enforce(f"resend:{user.id}", 3, 3600)
    raw = email_token_service.issue_token(db, user, email_token_service.PURPOSE_VERIFY)
    background.add_task(mail_service.send_verification_email, user.email, user.full_name, raw)
    return MessageOut(message="verification email sent")


# ---------------------------------------------------------------- password reset


@router.post("/forgot-password", response_model=MessageOut, status_code=status.HTTP_202_ACCEPTED)
def forgot_password(
    data: ForgotIn,
    request: Request,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
) -> MessageOut:
    email = data.email.strip().lower()
    enforce(f"forgot:ip:{client_ip(request)}", 20, 3600)
    enforce(f"forgot:email:{email}", 3, 3600)

    user = db.scalar(select(User).where(User.email == email))
    if user is not None and user.is_active:
        raw = email_token_service.issue_token(db, user, email_token_service.PURPOSE_RESET)
        background.add_task(mail_service.send_reset_email, user.email, raw)
    # Same answer whether or not the account exists, so this cannot be used to find accounts.
    return MessageOut(message="If an account exists for that email, a reset link has been sent.")


@router.post("/reset-password", response_model=MessageOut)
def reset_password(data: ResetIn, db: Session = Depends(get_db)) -> MessageOut:
    try:
        user = email_token_service.consume_token(
            db, data.token, email_token_service.PURPOSE_RESET
        )
    except email_token_service.InvalidEmailToken:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="invalid or expired link")

    user.password_hash = hash_password(data.password)
    if user.email_verified_at is None:
        user.email_verified_at = datetime.now(timezone.utc)  # they proved they own the inbox
    session_service.revoke_all_for_user(db, user.id)  # a reset ends every existing login
    db.commit()  # token use, new password and revocations are saved together
    return MessageOut(message="password changed")
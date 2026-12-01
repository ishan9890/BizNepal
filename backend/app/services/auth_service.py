from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import DUMMY_HASH, hash_password, verify_password
from app.models.user import User


class EmailAlreadyRegistered(Exception):
    pass


def register_user(db: Session, *, email: str, password: str, full_name: str) -> User:
    email = email.strip().lower()
    if db.scalar(select(User).where(User.email == email)) is not None:
        raise EmailAlreadyRegistered
    user = User(email=email, password_hash=hash_password(password), full_name=full_name)
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:  # two simultaneous registrations with the same email
        db.rollback()
        raise EmailAlreadyRegistered from exc
    return user


def authenticate(db: Session, *, email: str, password: str) -> User | None:
    user = db.scalar(select(User).where(User.email == email.strip().lower()))
    if user is None:
        verify_password(password, DUMMY_HASH)  # keep timing similar to a real check
        return None
    if not verify_password(password, user.password_hash) or not user.is_active:
        return None
    return user
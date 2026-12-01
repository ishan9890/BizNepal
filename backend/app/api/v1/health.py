"""Health endpoints: liveness (no DB) and database connectivity."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.db import get_db

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict[str, str]:
    """Is the API process up? Does not touch the database."""
    settings = get_settings()
    return {"status": "ok", "app": settings.app_name, "environment": settings.environment}


@router.get("/health/db")
def health_db(db: Session = Depends(get_db)) -> dict[str, str]:
    """Can the API reach PostgreSQL? Returns 503 if not."""
    try:
        version = db.execute(text("select version()")).scalar_one()
    except SQLAlchemyError as exc:
        # Do not leak connection details to clients.
        raise HTTPException(status_code=503, detail="database unavailable") from exc
    return {"status": "ok", "database": str(version)}

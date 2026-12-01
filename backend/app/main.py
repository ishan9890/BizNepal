"""FastAPI application entry point."""
from fastapi import FastAPI

from app.api.v1 import health
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    docs_url="/docs",  # OpenAPI UI; restrict/disable in production later
)

app.include_router(health.router, prefix="/api/v1")

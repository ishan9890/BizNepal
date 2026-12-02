"""FastAPI application entry point."""
from fastapi import FastAPI

from app.api.v1 import auth, businesses, health, users
from app.core.config import get_settings
from app.middleware.csrf import csrf_guard

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    docs_url="/docs",  # OpenAPI UI; restrict/disable in production later
)

app.middleware("http")(csrf_guard)

app.include_router(health.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(businesses.router, prefix="/api/v1")
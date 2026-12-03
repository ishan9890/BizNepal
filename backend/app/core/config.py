"""Application settings, loaded from environment variables / the project's .env file."""
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL

# backend/app/core/config.py -> parents[3] is the project root (biznepal-ai/)
PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "BizNepal AI"
    environment: str = "development"

    postgres_host: str = "localhost"
    postgres_port: int = 5432
    postgres_user: str = "biznepal"
    postgres_password: str = ""
    postgres_db: str = "biznepal"
    jwt_secret: str = ""
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 15
    refresh_token_days: int = 14
    auth_cookie_name: str = "biznepal_session"
    refresh_cookie_name: str = "biznepal_refresh"
    # Must be True in production (HTTPS). False lets cookies work on http://localhost.
    cookie_secure: bool = False

    smtp_host: str = "localhost"
    smtp_port: int = 1025
    mail_from: str = "BizNepal AI <no-reply@biznepal.local>"
    frontend_url: str = "http://localhost:3000"

    # Only enable behind a proxy you control: the client IP is then read from X-Forwarded-For.
    trust_proxy_headers: bool = False
    rate_limits_enabled: bool = True

    @property
    def database_url(self) -> URL:
        # URL.create escapes special characters in the password safely.
        return URL.create(
            drivername="postgresql+psycopg",
            username=self.postgres_user,
            password=self.postgres_password,
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()

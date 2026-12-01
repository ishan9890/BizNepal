"""Shared test setup: a separate database, built by running the real migrations."""
import os
from collections.abc import Iterator
from pathlib import Path

# Must be set before the app is imported. Real OS env vars (or .env) take priority.
os.environ.setdefault("JWT_SECRET", "test-only-secret-" + "x" * 40)

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import sessionmaker

import app.models  # noqa: F401
from app.core.config import get_settings
from app.core.db import Base, get_db
from app.main import app

BACKEND_DIR = Path(__file__).resolve().parents[2]
TEST_DB_NAME = "biznepal_test"


@pytest.fixture(scope="session")
def test_engine() -> Iterator[Engine]:
    url = get_settings().database_url.set(database=TEST_DB_NAME)
    assert url.database == TEST_DB_NAME  # safety: never touch the dev database
    engine = create_engine(url, pool_pre_ping=True)

    # Start from a clean slate, then build the schema with the real migrations.
    Base.metadata.drop_all(engine)
    with engine.begin() as conn:
        conn.execute(text("DROP TABLE IF EXISTS alembic_version"))
    cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    cfg.attributes["url"] = url
    cfg.attributes["configure_logger"] = False
    command.upgrade(cfg, "head")

    yield engine
    engine.dispose()


@pytest.fixture()
def client(test_engine: Engine) -> Iterator[TestClient]:
    TestSession = sessionmaker(bind=test_engine, autoflush=False, expire_on_commit=False)

    def override_get_db():
        db = TestSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

    # Empty the tables after every test so tests cannot affect each other.
    with test_engine.begin() as conn:
        conn.execute(text("TRUNCATE memberships, businesses, users CASCADE"))
"""Phase 1A tests. test_health_db needs PostgreSQL running with your .env credentials."""
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_ok() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["app"] == "BizNepal AI"


def test_health_db_connects_to_postgres() -> None:
    response = client.get("/api/v1/health/db")
    assert response.status_code == 200, response.text
    assert "PostgreSQL" in response.json()["database"]

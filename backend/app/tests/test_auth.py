import uuid
from datetime import datetime, timedelta, timezone

import jwt
from sqlalchemy import text

from app.tests.helpers import PASSWORD, auth_headers, login, register


def test_register_returns_user_without_password(client):
    response = register(client)
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "owner@example.com"
    assert "password" not in body and "password_hash" not in body


def test_password_is_stored_as_argon2id_hash(client, test_engine):
    register(client)
    with test_engine.connect() as conn:
        stored = conn.execute(text("select password_hash from users")).scalar_one()
    assert stored.startswith("$argon2id$")
    assert PASSWORD not in stored


def test_duplicate_email_rejected_case_insensitively(client):
    assert register(client, email="owner@example.com").status_code == 201
    assert register(client, email="Owner@Example.com").status_code == 409


def test_short_password_rejected(client):
    assert register(client, password="short").status_code == 422


def test_login_success_returns_token(client):
    register(client)
    response = login(client, "owner@example.com")
    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"


def test_wrong_password_and_unknown_email_give_identical_errors(client):
    register(client)
    wrong_password = login(client, "owner@example.com", "not-the-password")
    unknown_email = login(client, "nobody@example.com")
    assert wrong_password.status_code == unknown_email.status_code == 401
    assert wrong_password.json() == unknown_email.json()


def test_me_requires_authentication(client):
    assert client.get("/api/v1/me").status_code == 401


def test_me_returns_current_user(client):
    headers = auth_headers(client)
    response = client.get("/api/v1/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "owner@example.com"


def test_token_signed_with_wrong_secret_is_rejected(client):
    register(client)
    forged = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "type": "access",             
            "sid": str(uuid.uuid4()),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
        },
        "a-different-secret-" + "y" * 40,
        algorithm="HS256",
    )
    response = client.get("/api/v1/me", headers={"Authorization": f"Bearer {forged}"})
    assert response.status_code == 401


def test_expired_token_is_rejected(client, monkeypatch):
    from app.core.config import get_settings

    register(client)
    expired = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "type": "access",
            "sid": str(uuid.uuid4()),
            "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
        },
        get_settings().jwt_secret,
        algorithm="HS256",
    )
    response = client.get("/api/v1/me", headers={"Authorization": f"Bearer {expired}"})
    assert response.status_code == 401
import re

from sqlalchemy import text

from app.tests.helpers import auth_headers, login, register

TOKEN_PATTERN = re.compile(r"token=([\w-]+)")
VERIFY = "/api/v1/auth/verify-email"
FORGOT = "/api/v1/auth/forgot-password"
RESET = "/api/v1/auth/reset-password"


def token_from(message: dict[str, str]) -> str:
    match = TOKEN_PATTERN.search(message["body"])
    assert match, message["body"]
    return match.group(1)


# ---------------------------------------------------------------- verification


def test_registration_sends_verification_email(client, outbox):
    register(client)
    assert len(outbox) == 1
    assert outbox[0]["to"] == "owner@example.com"
    assert "/verify-email?token=" in outbox[0]["body"]


def test_new_account_is_unverified(client):
    headers = auth_headers(client)
    assert client.get("/api/v1/me", headers=headers).json()["email_verified_at"] is None


def test_verify_email_marks_account_verified(client, outbox):
    headers = auth_headers(client)
    token = token_from(outbox[0])
    assert client.post(VERIFY, json={"token": token}).status_code == 200
    assert client.get("/api/v1/me", headers=headers).json()["email_verified_at"] is not None


def test_verification_token_works_only_once(client, outbox):
    register(client)
    token = token_from(outbox[0])
    assert client.post(VERIFY, json={"token": token}).status_code == 200
    assert client.post(VERIFY, json={"token": token}).status_code == 400


def test_unknown_verification_token_rejected(client):
    assert client.post(VERIFY, json={"token": "a" * 43}).status_code == 400


def test_expired_verification_token_rejected(client, outbox, test_engine):
    register(client)
    token = token_from(outbox[0])
    with test_engine.begin() as conn:
        conn.execute(text("update email_tokens set expires_at = now() - interval '1 minute'"))
    assert client.post(VERIFY, json={"token": token}).status_code == 400


def test_resend_requires_login(client):
    assert client.post("/api/v1/auth/resend-verification").status_code == 401


def test_resend_issues_new_token_and_disables_the_old_one(client, outbox):
    headers = auth_headers(client)
    old = token_from(outbox[0])
    response = client.post("/api/v1/auth/resend-verification", headers=headers)
    assert response.status_code == 202
    assert len(outbox) == 2
    new = token_from(outbox[1])
    assert client.post(VERIFY, json={"token": old}).status_code == 400
    assert client.post(VERIFY, json={"token": new}).status_code == 200


# ---------------------------------------------------------------- password reset


def test_forgot_password_does_not_reveal_whether_email_exists(client, outbox):
    register(client)
    outbox.clear()
    known = client.post(FORGOT, json={"email": "owner@example.com"})
    unknown = client.post(FORGOT, json={"email": "nobody@example.com"})
    assert known.status_code == unknown.status_code == 202
    assert known.json() == unknown.json()
    assert len(outbox) == 1
    assert outbox[0]["to"] == "owner@example.com"


def test_reset_password_changes_password_and_ends_old_sessions(client, outbox):
    old_session = auth_headers(client)
    outbox.clear()
    client.post(FORGOT, json={"email": "owner@example.com"})
    token = token_from(outbox[0])

    response = client.post(RESET, json={"token": token, "password": "brand-new-password"})
    assert response.status_code == 200

    # The login that existed before the reset no longer works.
    assert client.get("/api/v1/me", headers=old_session).status_code == 401
    # Old password is dead, new password works.
    assert login(client, "owner@example.com").status_code == 401
    new_login = login(client, "owner@example.com", "brand-new-password")
    assert new_login.status_code == 200
    # Receiving the email proved ownership of the address.
    bearer = {"Authorization": f"Bearer {new_login.json()['access_token']}"}
    assert client.get("/api/v1/me", headers=bearer).json()["email_verified_at"] is not None


def test_reset_token_works_only_once(client, outbox):
    register(client)
    outbox.clear()
    client.post(FORGOT, json={"email": "owner@example.com"})
    token = token_from(outbox[0])
    assert client.post(RESET, json={"token": token, "password": "brand-new-password"}).status_code == 200
    assert client.post(RESET, json={"token": token, "password": "another-new-password"}).status_code == 400


def test_reset_rejects_short_password(client, outbox):
    register(client)
    outbox.clear()
    client.post(FORGOT, json={"email": "owner@example.com"})
    token = token_from(outbox[0])
    assert client.post(RESET, json={"token": token, "password": "short"}).status_code == 422


def test_verification_token_cannot_be_used_to_reset_a_password(client, outbox):
    register(client)
    verify_token = token_from(outbox[0])
    response = client.post(RESET, json={"token": verify_token, "password": "brand-new-password"})
    assert response.status_code == 400


def test_forgot_password_is_rate_limited_per_email(client):
    for _ in range(3):
        assert client.post(FORGOT, json={"email": "nobody@example.com"}).status_code == 202
    response = client.post(FORGOT, json={"email": "nobody@example.com"})
    assert response.status_code == 429
    assert "retry-after" in response.headers
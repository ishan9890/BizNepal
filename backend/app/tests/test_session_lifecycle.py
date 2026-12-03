from sqlalchemy import text

from app.tests.helpers import auth_headers, login, register

CSRF = {"X-Requested-With": "biznepal"}
REFRESH = "/api/v1/auth/refresh"
REFRESH_COOKIE = "biznepal_refresh"


def start_session(client) -> str:
    """Register + log in. Returns the access token; cookies stay in the client's jar."""
    register(client)
    response = login(client, "owner@example.com")
    assert response.status_code == 200
    return response.json()["access_token"]


def refresh_with(client, raw_token: str):
    """Send a refresh request carrying an explicit refresh cookie value."""
    return client.post(REFRESH, headers={**CSRF, "Cookie": f"{REFRESH_COOKIE}={raw_token}"})


def age_sessions(test_engine) -> None:
    """Pretend the last refresh happened a minute ago (outside the reuse grace window)."""
    with test_engine.begin() as conn:
        conn.execute(text("update sessions set last_used_at = now() - interval '1 minute'"))


def test_login_creates_a_session_row(client, test_engine):
    start_session(client)
    with test_engine.connect() as conn:
        count = conn.execute(text("select count(*) from sessions where revoked_at is null")).scalar_one()
    assert count == 1


def test_refresh_token_is_stored_hashed(client, test_engine):
    start_session(client)
    raw = client.cookies.get(REFRESH_COOKIE)
    assert raw
    with test_engine.connect() as conn:
        stored = conn.execute(text("select refresh_hash from sessions")).scalar_one()
    assert raw not in stored
    assert len(stored) == 64


def test_refresh_rotates_the_refresh_token(client):
    start_session(client)
    old = client.cookies.get(REFRESH_COOKIE)
    assert client.post(REFRESH, headers=CSRF).status_code == 200
    assert client.cookies.get(REFRESH_COOKIE) != old
    assert client.get("/api/v1/me").status_code == 200


def test_refresh_without_cookie_is_rejected(client):
    assert client.post(REFRESH, headers=CSRF).status_code == 401


def test_reusing_a_rotated_refresh_token_revokes_the_whole_session(client, test_engine):
    start_session(client)
    old = client.cookies.get(REFRESH_COOKIE)
    assert client.post(REFRESH, headers=CSRF).status_code == 200
    newest = client.cookies.get(REFRESH_COOKIE)
    age_sessions(test_engine)

    assert refresh_with(client, old).status_code == 401  # replayed old token
    # ...and the session is dead, even for the newest token.
    assert refresh_with(client, newest).status_code == 401


def test_quick_double_refresh_is_tolerated_without_revoking(client):
    start_session(client)
    old = client.cookies.get(REFRESH_COOKIE)
    assert client.post(REFRESH, headers=CSRF).status_code == 200
    newest = client.cookies.get(REFRESH_COOKIE)

    assert refresh_with(client, old).status_code == 401  # rejected, but...
    assert refresh_with(client, newest).status_code == 200  # ...the session survives


def test_logout_revokes_the_access_token_immediately(client):
    token = start_session(client)
    assert client.post("/api/v1/auth/logout", headers=CSRF).status_code == 204
    # The token has not expired, but its session is revoked.
    response = client.get("/api/v1/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 401


def test_logout_all_ends_every_session(client):
    register(client)
    first = login(client, "owner@example.com").json()["access_token"]
    client.cookies.clear()
    second = login(client, "owner@example.com").json()["access_token"]
    client.cookies.clear()

    response = client.post("/api/v1/auth/logout-all", headers={"Authorization": f"Bearer {first}"})
    assert response.status_code == 204
    for token in (first, second):
        assert client.get("/api/v1/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401


def test_logout_all_does_not_touch_other_users(client):
    owner = auth_headers(client, "owner@example.com")
    other = auth_headers(client, "other@example.com")
    assert client.post("/api/v1/auth/logout-all", headers=owner).status_code == 204
    assert client.get("/api/v1/me", headers=other).status_code == 200


def test_expired_session_is_rejected(client, test_engine):
    token = start_session(client)
    with test_engine.begin() as conn:
        conn.execute(text("update sessions set expires_at = now() - interval '1 minute'"))
    response = client.get("/api/v1/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 401


def test_login_is_rate_limited_per_email(client):
    register(client)
    for _ in range(10):
        assert login(client, "owner@example.com", "wrong-password-x").status_code == 401
    blocked = login(client, "owner@example.com", "wrong-password-x")
    assert blocked.status_code == 429
    assert "retry-after" in blocked.headers
    # The lockout applies even to the correct password until the window passes.
    assert login(client, "owner@example.com").status_code == 429
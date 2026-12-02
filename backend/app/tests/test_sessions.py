from app.tests.helpers import login, register

CSRF = {"X-Requested-With": "biznepal"}
BUSINESS = {"name": "Himal Mart", "industry": "grocery"}


def logged_in(client):
    register(client)
    return login(client, "owner@example.com")


def test_login_sets_httponly_session_cookie(client):
    cookie = logged_in(client).headers["set-cookie"].lower()
    assert "biznepal_session=" in cookie
    assert "httponly" in cookie
    assert "samesite=lax" in cookie


def test_cookie_authenticates_without_authorization_header(client):
    logged_in(client)
    assert client.get("/api/v1/me").status_code == 200


def test_cookie_requests_that_change_data_need_csrf_header(client):
    logged_in(client)
    assert client.post("/api/v1/businesses", json=BUSINESS).status_code == 403
    assert client.post("/api/v1/businesses", json=BUSINESS, headers=CSRF).status_code == 201


def test_logout_removes_session_cookie(client):
    logged_in(client)
    assert client.post("/api/v1/auth/logout", headers=CSRF).status_code == 204
    assert client.get("/api/v1/me").status_code == 401
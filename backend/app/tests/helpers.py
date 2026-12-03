from fastapi.testclient import TestClient

PASSWORD = "correct-horse-battery"


def register(client: TestClient, email: str = "owner@example.com", **overrides):
    payload = {"email": email, "password": PASSWORD, "full_name": "Test User", **overrides}
    return client.post("/api/v1/auth/register", json=payload)


def login(client: TestClient, email: str, password: str = PASSWORD):
    return client.post("/api/v1/auth/login", json={"email": email, "password": password})


def auth_headers(client: TestClient, email: str = "owner@example.com") -> dict[str, str]:
    assert register(client, email=email).status_code == 201
    token = login(client, email).json()["access_token"]
    # The test client keeps cookies like a browser. Clear the session cookie so tests
    # that use explicit Authorization headers never mix identities through the cookie jar.
    client.cookies.clear()
    return {"Authorization": f"Bearer {token}"}
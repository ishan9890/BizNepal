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
    return {"Authorization": f"Bearer {token}"}
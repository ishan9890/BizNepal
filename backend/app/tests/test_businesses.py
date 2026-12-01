from app.tests.helpers import auth_headers

BUSINESS = {"name": "Himal Mart", "industry": "grocery"}


def create(client, headers):
    return client.post("/api/v1/businesses", json=BUSINESS, headers=headers)


def test_create_business_makes_caller_the_owner(client):
    headers = auth_headers(client)
    response = create(client, headers)
    assert response.status_code == 201
    assert response.json()["currency"] == "NPR"
    assert response.json()["timezone"] == "Asia/Kathmandu"

    listing = client.get("/api/v1/businesses", headers=headers).json()
    assert len(listing) == 1
    assert listing[0]["role"] == "owner"


def test_invalid_industry_rejected(client):
    headers = auth_headers(client)
    response = client.post(
        "/api/v1/businesses", json={"name": "X Shop", "industry": "spaceships"}, headers=headers
    )
    assert response.status_code == 422


def test_business_endpoints_require_authentication(client):
    assert client.post("/api/v1/businesses", json=BUSINESS).status_code == 401
    assert client.get("/api/v1/businesses").status_code == 401


# ---- Tenant isolation: the most important tests in this phase ----

def test_member_can_open_own_business(client):
    headers = auth_headers(client)
    business_id = create(client, headers).json()["id"]
    assert client.get(f"/api/v1/businesses/{business_id}", headers=headers).status_code == 200


def test_other_user_cannot_open_someone_elses_business(client):
    owner = auth_headers(client, "owner@example.com")
    stranger = auth_headers(client, "stranger@example.com")
    business_id = create(client, owner).json()["id"]

    response = client.get(f"/api/v1/businesses/{business_id}", headers=stranger)
    assert response.status_code == 404  # 404, not 403: existence is not revealed


def test_other_user_does_not_see_business_in_listing(client):
    owner = auth_headers(client, "owner@example.com")
    stranger = auth_headers(client, "stranger@example.com")
    create(client, owner)

    assert client.get("/api/v1/businesses", headers=stranger).json() == []
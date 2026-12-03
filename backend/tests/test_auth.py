def register(client, *, name="North Star Academy", email="owner@example.in"):
    return client.post(
        "/api/auth/register",
        json={
            "institute_name": name,
            "full_name": "Ananya Rao",
            "email": email,
            "password": "SecurePilot2026",
        },
    )


def test_registration_creates_an_owner_and_returns_a_bearer_token(client):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["expires_in"] > 0
    assert body["user"]["role"] == "owner"
    assert body["user"]["email"] == "owner@example.in"
    assert "password" not in body["user"]
    assert "password_hash" not in body["user"]


def test_registration_rejects_duplicate_email_and_weak_password(client):
    assert register(client).status_code == 201
    duplicate = register(client, name="Another Institute")
    weak = client.post(
        "/api/auth/register",
        json={
            "institute_name": "Another Institute",
            "full_name": "Riya Sen",
            "email": "riya@example.in",
            "password": "alllowercase123",
        },
    )

    assert duplicate.status_code == 409
    assert weak.status_code == 422


def test_login_uses_generic_error_for_invalid_credentials(client):
    register(client)
    valid = client.post(
        "/api/auth/login",
        json={"email": "OWNER@example.in", "password": "SecurePilot2026"},
    )
    invalid = client.post(
        "/api/auth/login",
        json={"email": "missing@example.in", "password": "SecurePilot2026"},
    )

    assert valid.status_code == 200
    assert invalid.status_code == 401
    assert invalid.json()["detail"] == "Invalid email or password"


def test_authenticated_profile_contains_only_the_signed_institute(client):
    response = register(client)
    token = response.json()["access_token"]

    profile = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert profile.status_code == 200
    assert profile.json()["institute_name"] == "North Star Academy"
    assert profile.json()["institute_slug"].startswith("north-star-academy-")


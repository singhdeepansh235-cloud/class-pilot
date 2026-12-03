def register(client, institute_name, email):
    return client.post(
        "/api/auth/register",
        json={
            "institute_name": institute_name,
            "full_name": f"Owner {institute_name}",
            "email": email,
            "password": "SecurePilot2026",
        },
    ).json()


def test_dashboard_tenant_is_derived_from_authenticated_user(client):
    north = register(client, "North Star Academy", "north@example.in")
    south = register(client, "South Point Classes", "south@example.in")

    north_dashboard = client.get(
        "/api/dashboard/summary?tenant_id=" + south["user"]["institute_id"],
        headers={"Authorization": f"Bearer {north['access_token']}"},
    )
    south_dashboard = client.get(
        "/api/dashboard/summary",
        headers={"Authorization": f"Bearer {south['access_token']}"},
    )

    assert north_dashboard.status_code == 200
    assert north_dashboard.json()["institute_name"] == "North Star Academy"
    assert north_dashboard.json()["institute_slug"].startswith("north-star-academy-")
    assert south_dashboard.status_code == 200
    assert south_dashboard.json()["institute_name"] == "South Point Classes"


def test_dashboard_requires_a_valid_bearer_token(client):
    response = client.get("/api/dashboard/summary")

    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"


def test_owner_and_admin_can_create_only_permitted_tenant_staff(client):
    north = register(client, "North Star Academy", "north@example.in")
    south = register(client, "South Point Classes", "south@example.in")
    owner_headers = {"Authorization": f"Bearer {north['access_token']}"}

    admin = client.post(
        "/api/team/users",
        headers=owner_headers,
        json={
            "full_name": "Dev Shah",
            "email": "dev@example.in",
            "password": "SecurePilot2026",
            "role": "admin",
        },
    )
    foreign_tenant_attempt = client.post(
        "/api/team/users",
        headers=owner_headers,
        json={
            "full_name": "Imani Das",
            "email": "imani@example.in",
            "password": "SecurePilot2026",
            "role": "teacher",
            "institute_id": south["user"]["institute_id"],
        },
    )
    admin_login = client.post(
        "/api/auth/login",
        json={"email": "dev@example.in", "password": "SecurePilot2026"},
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}
    teacher = client.post(
        "/api/team/users",
        headers=admin_headers,
        json={
            "full_name": "Imani Das",
            "email": "imani@example.in",
            "password": "SecurePilot2026",
            "role": "teacher",
        },
    )
    admin_escalation = client.post(
        "/api/team/users",
        headers=admin_headers,
        json={
            "full_name": "Rohan Sen",
            "email": "rohan@example.in",
            "password": "SecurePilot2026",
            "role": "admin",
        },
    )

    assert admin.status_code == 201
    assert admin.json()["role"] == "admin"
    assert admin.json()["institute_id"] == north["user"]["institute_id"]
    assert foreign_tenant_attempt.status_code == 422
    assert admin_login.status_code == 200
    assert teacher.status_code == 201
    assert teacher.json()["role"] == "teacher"
    assert teacher.json()["institute_id"] == north["user"]["institute_id"]
    assert admin_escalation.status_code == 403


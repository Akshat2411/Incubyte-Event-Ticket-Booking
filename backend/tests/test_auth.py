
def test_register_user(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "TestPass123"
        }
    )

    assert response.status_code == 201


def test_registration_returns_user_details(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Akshat",
            "email": "akshat@example.com",
            "password": "SecurePass123"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert "id" in data
    assert data["name"] == "Akshat"
    assert data["email"] == "akshat@example.com"
    assert "password" not in data
    assert "password_hash" not in data

def test_duplicate_email_is_rejected(client):
    user = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "TestPass123"
    }

    first_response = client.post(
        "/api/auth/register", json=user
    )

    second_response = client.post(
        "/api/auth/register", json=user
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_invalid_email_is_rejected(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "invalid-email",
            "password": "TestPass123"
        }
    )

    assert response.status_code == 422


def test_short_password_is_rejected(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "123"
        }
    )

    assert response.status_code == 422


def test_user_cannot_register_as_admin(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "TestPass123",
            "role": "admin"
        }
    )

    assert response.status_code == 201
    assert response.json()["role"] == "user"

def test_password_is_securely_hashed():
    from app.security import hash_password, verify_password

    password = "TestPass123"
    hashed_password = hash_password(password)

    assert hashed_password != password
    assert verify_password(password, hashed_password)
    assert not verify_password("WrongPassword", hashed_password)

def test_login_with_valid_credentials(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "TestPass123"
        }
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "TestPass123"
        }
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_login_with_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "TestPass123"
        }
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "WrongPassword"
        }
    )

    assert response.status_code == 401


def test_login_with_unregistered_email(client):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "unknown@example.com",
            "password": "TestPass123"
        }
    )

    assert response.status_code == 401

def test_protected_route_without_token(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_protected_route_with_invalid_token(client):
    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": "Bearer invalid-token"
        }
    )

    assert response.status_code == 401


def test_protected_route_with_valid_token(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "TestPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "TestPass123"
        }
    )

    token = login_response.json()["access_token"]

    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 200
    assert response.json()["email"] == "test@example.com"
    assert "password_hash" not in response.json()

def test_admin_route_without_token(client):
    response = client.get("/api/auth/admin")
    assert response.status_code == 401


def test_normal_user_cannot_access_admin_route(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Normal User",
            "email": "user@example.com",
            "password": "TestPass123"
        }
    )

    login = client.post(
        "/api/auth/login",
        json={
            "email": "user@example.com",
            "password": "TestPass123"
        }
    )

    token = login.json()["access_token"]

    response = client.get(
        "/api/auth/admin",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403

def test_admin_can_access_admin_route(client):
    from app.database import get_db
    from app.main import app
    from app.models import User
    from app.security import hash_password

    session_generator = app.dependency_overrides[get_db]()
    db = next(session_generator)

    try:
        admin = User(
            name="Test Admin",
            email="admin@example.com",
            password_hash=hash_password("AdminPass123"),
            role="admin"
        )

        db.add(admin)
        db.commit()
    finally:
        session_generator.close()

    login = client.post(
        "/api/auth/login",
        json={
            "email": "admin@example.com",
            "password": "AdminPass123"
        }
    )

    assert login.status_code == 200

    token = login.json()["access_token"]

    response = client.get(
        "/api/auth/admin",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200

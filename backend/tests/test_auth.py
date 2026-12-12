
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

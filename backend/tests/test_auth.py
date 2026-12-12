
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

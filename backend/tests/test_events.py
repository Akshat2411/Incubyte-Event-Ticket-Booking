
from datetime import datetime, timedelta, timezone


def event_data():
    future_date = datetime.now(timezone.utc) + timedelta(days=30)

    return {
        "event_code": "EVT001",
        "name": "Music Concert",
        "venue": "New Delhi",
        "category": "Music",
        "event_datetime": future_date.isoformat(),
        "ticket_price": 500,
        "available_seats": 100
    }


def test_create_event_without_token(client):
    response = client.post(
        "/api/events",
        json=event_data()
    )

    assert response.status_code == 401


def test_normal_user_cannot_create_event(client):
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

    response = client.post(
        "/api/events",
        json=event_data(),
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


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

def admin_headers(client):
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

    return {"Authorization": f"Bearer {token}"}


def test_admin_can_create_event(client):
    response = client.post(
        "/api/events",
        json=event_data(),
        headers=admin_headers(client)
    )

    assert response.status_code == 201

    data = response.json()

    assert "id" in data
    assert data["event_code"] == "EVT001"
    assert data["name"] == "Music Concert"
    assert data["available_seats"] == 100


def test_duplicate_event_code_is_rejected(client):
    headers = admin_headers(client)

    first_response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert first_response.status_code == 201

    second_response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert second_response.status_code == 409

def test_view_events_without_token(client):
    response = client.get("/api/events")

    assert response.status_code == 401


def test_view_upcoming_events(client):
    headers = admin_headers(client)

    upcoming_event = event_data()

    response = client.post(
        "/api/events",
        json=upcoming_event,
        headers=headers
    )

    assert response.status_code == 201

    past_event = event_data()
    past_event["event_code"] = "EVT002"
    past_event["name"] = "Past Concert"
    past_event["event_datetime"] = (
        datetime.now(timezone.utc) - timedelta(days=5)
    ).isoformat()

    response = client.post(
        "/api/events",
        json=past_event,
        headers=headers
    )

    assert response.status_code == 201

    response = client.get(
        "/api/events",
        headers=headers
    )

    assert response.status_code == 200

    events = response.json()

    assert len(events) == 1
    assert events[0]["event_code"] == "EVT001"


def test_normal_user_can_view_events(client):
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

    assert login.status_code == 200

    token = login.json()["access_token"]

    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json() == []

def create_sample_events(client):
    headers = admin_headers(client)

    first_event = event_data()

    second_event = event_data()
    second_event.update({
        "event_code": "EVT002",
        "name": "Comedy Show",
        "venue": "Noida",
        "category": "Comedy",
        "ticket_price": 1000,
        "event_datetime": (
            datetime.now(timezone.utc)
            + timedelta(days=60)
        ).isoformat()
    })

    for event in [first_event, second_event]:
        response = client.post(
            "/api/events",
            json=event,
            headers=headers
        )
        assert response.status_code == 201

    return headers


def test_search_without_token(client):
    response = client.get("/api/events/search")
    assert response.status_code == 401


def test_search_by_name(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events/search",
        params={"name": "music"},
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT001"


def test_search_by_venue(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events/search",
        params={"venue": "Noida"},
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT002"


def test_search_by_category(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events/search",
        params={"category": "Comedy"},
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["category"] == "Comedy"


def test_search_by_price_range(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events/search",
        params={
            "min_price": 400,
            "max_price": 700
        },
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT001"


def test_search_by_date_range(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events/search",
        params={
            "start_date": (
                datetime.now(timezone.utc)
                + timedelta(days=20)
            ).isoformat(),
            "end_date": (
                datetime.now(timezone.utc)
                + timedelta(days=40)
            ).isoformat()
        },
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT001"


def test_search_with_multiple_filters(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events/search",
        params={
            "category": "Music",
            "max_price": 600
        },
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT001"


def test_search_with_no_matching_events(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events/search",
        params={"name": "Cricket"},
        headers=headers
    )

    assert response.status_code == 200
    assert response.json() == []


def test_invalid_price_range(client):
    headers = admin_headers(client)

    response = client.get(
        "/api/events/search",
        params={
            "min_price": 1000,
            "max_price": 500
        },
        headers=headers
    )

    assert response.status_code == 422

def test_admin_can_update_event(client):
    headers = admin_headers(client)

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert response.status_code == 201

    event_id = response.json()["id"]

    updated_event = event_data()
    updated_event["name"] = "Updated Music Concert"
    updated_event["venue"] = "Noida"
    updated_event["ticket_price"] = 750

    response = client.put(
        f"/api/events/{event_id}",
        json=updated_event,
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Music Concert"
    assert response.json()["venue"] == "Noida"
    assert float(response.json()["ticket_price"]) == 750


def test_update_event_without_token(client):
    response = client.put(
        "/api/events/1",
        json=event_data()
    )

    assert response.status_code == 401


def test_normal_user_cannot_update_event(client):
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

    assert login.status_code == 200

    token = login.json()["access_token"]

    response = client.put(
        "/api/events/1",
        json=event_data(),
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_update_nonexistent_event(client):
    headers = admin_headers(client)

    response = client.put(
        "/api/events/9999",
        json=event_data(),
        headers=headers
    )

    assert response.status_code == 404


def test_update_with_duplicate_event_code(client):
    headers = create_sample_events(client)

    response = client.get(
        "/api/events",
        headers=headers
    )

    assert response.status_code == 200

    event_id = response.json()[0]["id"]

    updated_event = event_data()
    updated_event["event_code"] = "EVT002"

    response = client.put(
        f"/api/events/{event_id}",
        json=updated_event,
        headers=headers
    )

    assert response.status_code == 409

def test_admin_can_delete_event(client):
    headers = admin_headers(client)

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert response.status_code == 201

    event_id = response.json()["id"]

    response = client.delete(
        f"/api/events/{event_id}",
        headers=headers
    )

    assert response.status_code == 204

    response = client.get(
        "/api/events",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json() == []


def test_delete_event_without_token(client):
    response = client.delete("/api/events/1")

    assert response.status_code == 401


def test_normal_user_cannot_delete_event(client):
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

    assert login.status_code == 200

    token = login.json()["access_token"]

    response = client.delete(
        "/api/events/1",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_delete_nonexistent_event(client):
    headers = admin_headers(client)

    response = client.delete(
        "/api/events/9999",
        headers=headers
    )

    assert response.status_code == 404

def test_admin_can_add_seats(client):
    headers = admin_headers(client)

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert response.status_code == 201

    event_id = response.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 50},
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["available_seats"] == 150


def test_add_seats_without_token(client):
    response = client.post(
        "/api/events/1/add-seats",
        json={"seats": 50}
    )

    assert response.status_code == 401


def test_normal_user_cannot_add_seats(client):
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

    assert login.status_code == 200

    token = login.json()["access_token"]

    response = client.post(
        "/api/events/1/add-seats",
        json={"seats": 50},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_add_seats_to_nonexistent_event(client):
    headers = admin_headers(client)

    response = client.post(
        "/api/events/9999/add-seats",
        json={"seats": 50},
        headers=headers
    )

    assert response.status_code == 404


def test_invalid_seat_count_is_rejected(client):
    headers = admin_headers(client)

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert response.status_code == 201

    event_id = response.json()["id"]

    for seats in [-10, 0, 2.5, True, "10"]:
        response = client.post(
            f"/api/events/{event_id}/add-seats",
            json={"seats": seats},
            headers=headers
        )

        assert response.status_code == 422

    response = client.get(
        "/api/events",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()[0]["available_seats"] == 100


import pytest
from datetime import datetime, timedelta, timezone

from tests.test_events import admin_headers, event_data


def user_headers(client, email="customer@example.com"):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test Customer",
            "email": email,
            "password": "TestPass123"
        }
    )

    assert response.status_code == 201

    login = client.post(
        "/api/auth/login",
        json={
            "email": email,
            "password": "TestPass123"
        }
    )

    assert login.status_code == 200

    return {
        "Authorization":
        f"Bearer {login.json()['access_token']}"
    }


def create_event(client, past=False):
    headers = admin_headers(client)
    data = event_data()

    if past:
        data["event_datetime"] = (
            datetime.now(timezone.utc)
            - timedelta(days=1)
        ).isoformat()

    response = client.post(
        "/api/events",
        json=data,
        headers=headers
    )

    assert response.status_code == 201

    return response.json()["id"]


def book_tickets(client, event_id, headers, tickets=2):
    return client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": tickets},
        headers=headers
    )


def available_seats(client, headers, event_id):
    response = client.get(
        "/api/events",
        headers=headers
    )

    assert response.status_code == 200

    return next(
        event["available_seats"]
        for event in response.json()
        if event["id"] == event_id
    )


def test_successful_booking(client):
    event_id = create_event(client)
    headers = user_headers(client)

    response = book_tickets(
        client, event_id, headers
    )

    assert response.status_code == 201

    data = response.json()

    assert data["tickets"] == 2
    assert data["event_id"] == event_id
    assert float(data["total_price"]) == 1000
    assert data["status"] == "confirmed"
    assert "booking_datetime" in data

    assert available_seats(
        client, headers, event_id
    ) == 98


def test_booking_without_token(client):
    response = client.post(
        "/api/events/1/book",
        json={"tickets": 2}
    )

    assert response.status_code == 401


def test_booking_nonexistent_event(client):
    headers = user_headers(client)

    response = book_tickets(
        client, 9999, headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


def test_booking_more_than_available_seats(client):
    event_id = create_event(client)
    headers = user_headers(client)

    response = book_tickets(
        client, event_id, headers, 101
    )

    assert response.status_code == 400

    assert available_seats(
        client, headers, event_id
    ) == 100


@pytest.mark.parametrize(
    "tickets", [0, -1, 2.5, True, "2"]
)
def test_invalid_ticket_count(client, tickets):
    event_id = create_event(client)
    headers = user_headers(client)

    response = book_tickets(
        client, event_id, headers, tickets
    )

    assert response.status_code == 422

    assert available_seats(
        client, headers, event_id
    ) == 100


def test_booking_past_event(client):
    event_id = create_event(client, past=True)
    headers = user_headers(client)

    response = book_tickets(
        client, event_id, headers
    )

    assert response.status_code == 400


def test_booking_all_available_seats(client):
    event_id = create_event(client)
    headers = user_headers(client)

    response = book_tickets(
        client, event_id, headers, 100
    )

    assert response.status_code == 201

    assert available_seats(
        client, headers, event_id
    ) == 0

    response = book_tickets(
        client, event_id, headers, 1
    )

    assert response.status_code == 400


def test_view_my_bookings(client):
    event_id = create_event(client)
    headers = user_headers(client)

    booking = book_tickets(
        client, event_id, headers
    )

    assert booking.status_code == 201

    response = client.get(
        "/api/bookings/me",
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == booking.json()["id"]


def test_user_cannot_view_other_bookings(client):
    event_id = create_event(client)

    first_user = user_headers(
        client, "first@example.com"
    )

    second_user = user_headers(
        client, "second@example.com"
    )

    response = book_tickets(
        client, event_id, first_user
    )

    assert response.status_code == 201

    response = client.get(
        "/api/bookings/me",
        headers=second_user
    )

    assert response.status_code == 200
    assert response.json() == []


def test_booking_history_without_token(client):
    response = client.get("/api/bookings/me")

    assert response.status_code == 401


def test_cancel_booking(client):
    event_id = create_event(client)
    headers = user_headers(client)

    booking = book_tickets(
        client, event_id, headers
    )

    assert booking.status_code == 201

    booking_id = booking.json()["id"]

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"

    assert available_seats(
        client, headers, event_id
    ) == 100


def test_cannot_cancel_twice(client):
    event_id = create_event(client)
    headers = user_headers(client)

    booking = book_tickets(
        client, event_id, headers
    )

    assert booking.status_code == 201

    booking_id = booking.json()["id"]

    first = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=headers
    )

    assert first.status_code == 200

    second = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=headers
    )

    assert second.status_code == 400

    assert available_seats(
        client, headers, event_id
    ) == 100


def test_cannot_cancel_another_users_booking(client):
    event_id = create_event(client)

    owner = user_headers(
        client, "owner@example.com"
    )

    other = user_headers(
        client, "other@example.com"
    )

    booking = book_tickets(
        client, event_id, owner
    )

    assert booking.status_code == 201

    booking_id = booking.json()["id"]

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=other
    )

    assert response.status_code == 403

    assert available_seats(
        client, owner, event_id
    ) == 98


def test_cancel_nonexistent_booking(client):
    headers = user_headers(client)

    response = client.post(
        "/api/bookings/9999/cancel",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Booking not found"


def test_cancel_without_token(client):
    response = client.post(
        "/api/bookings/1/cancel"
    )

    assert response.status_code == 401


def test_cannot_cancel_after_event_starts(client):
    admin = admin_headers(client)

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=admin
    )

    assert response.status_code == 201
    event_id = response.json()["id"]

    headers = user_headers(client)

    booking = book_tickets(
        client, event_id, headers
    )

    assert booking.status_code == 201

    updated = event_data()
    updated["event_datetime"] = (
        datetime.now(timezone.utc)
        - timedelta(days=1)
    ).isoformat()

    response = client.put(
        f"/api/events/{event_id}",
        json=updated,
        headers=admin
    )

    assert response.status_code == 200

    booking_id = booking.json()["id"]

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=headers
    )

    assert response.status_code == 400


def test_booking_price_remains_unchanged(client):
    admin = admin_headers(client)

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=admin
    )

    assert response.status_code == 201
    event_id = response.json()["id"]

    headers = user_headers(client)

    booking = book_tickets(
        client, event_id, headers
    )

    assert booking.status_code == 201

    updated = event_data()
    updated["ticket_price"] = 1000

    response = client.put(
        f"/api/events/{event_id}",
        json=updated,
        headers=admin
    )

    assert response.status_code == 200

    response = client.get(
        "/api/bookings/me",
        headers=headers
    )

    assert response.status_code == 200
    assert float(response.json()[0]["total_price"]) == 1000


def test_cannot_delete_event_with_bookings(client):
    admin = admin_headers(client)

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=admin
    )

    assert response.status_code == 201
    event_id = response.json()["id"]

    headers = user_headers(client)

    booking = book_tickets(
        client, event_id, headers
    )

    assert booking.status_code == 201

    response = client.delete(
        f"/api/events/{event_id}",
        headers=admin
    )

    assert response.status_code == 409

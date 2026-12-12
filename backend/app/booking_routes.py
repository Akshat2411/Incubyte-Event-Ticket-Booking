
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Event, Booking
from app.dependencies import get_current_user
from app.schemas import BookingRequest, BookingResponse


router = APIRouter()


def current_utc_time():
    return datetime.now(
        timezone.utc
    ).replace(tzinfo=None)


# Book tickets

@router.post(
    "/api/events/{event_id}/book",
    status_code=201,
    response_model=BookingResponse
)
def book_event(
    event_id: int,
    request: BookingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = current_utc_time()

    statement = (
        update(Event)
        .where(
            Event.id == event_id,
            Event.event_datetime > now,
            Event.available_seats >= request.tickets
        )
        .values(
            available_seats=(
                Event.available_seats - request.tickets
            )
        )
    )

    result = db.execute(statement)

    if result.rowcount == 0:
        db.rollback()

        event = db.get(Event, event_id)

        if event is None:
            raise HTTPException(
                status_code=404,
                detail="Event not found"
            )

        if event.event_datetime <= now:
            raise HTTPException(
                status_code=400,
                detail="Cannot book a past event"
            )

        raise HTTPException(
            status_code=400,
            detail="Not enough available seats"
        )

    event = db.get(Event, event_id)

    booking = Booking(
        user_id=current_user.id,
        event_id=event_id,
        tickets=request.tickets,
        total_price=event.ticket_price * request.tickets,
        booking_datetime=now,
        status="confirmed"
    )

    try:
        db.add(booking)
        db.commit()

    except Exception:
        db.rollback()
        raise

    db.refresh(booking)

    return booking


# View booking history

@router.get(
    "/api/bookings/me",
    response_model=list[BookingResponse]
)
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bookings = db.scalars(
        select(Booking)
        .where(
            Booking.user_id == current_user.id
        )
        .order_by(
            Booking.booking_datetime.desc(),
            Booking.id.desc()
        )
    ).all()

    return bookings


# Cancel booking

@router.post(
    "/api/bookings/{booking_id}/cancel",
    response_model=BookingResponse
)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = db.get(Booking, booking_id)

    if booking is None:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if booking.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot cancel this booking"
        )

    now = current_utc_time()

    statement = (
        update(Booking)
        .where(
            Booking.id == booking_id,
            Booking.user_id == current_user.id,
            Booking.status == "confirmed",
            Booking.event_id.in_(
                select(Event.id).where(
                    Event.event_datetime > now
                )
            )
        )
        .values(status="cancelled")
    )

    result = db.execute(statement)

    if result.rowcount == 0:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Booking already cancelled or event has started"
        )

    try:
        db.execute(
            update(Event)
            .where(Event.id == booking.event_id)
            .values(
                available_seats=(
                    Event.available_seats + booking.tickets
                )
            )
        )

        db.commit()

    except Exception:
        db.rollback()
        raise

    db.refresh(booking)

    return booking

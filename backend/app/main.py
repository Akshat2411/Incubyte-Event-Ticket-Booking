
from fastapi import FastAPI, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import select, update
from datetime import datetime, timezone
from decimal import Decimal

from app.database import Base, engine, get_db
from app.models import User, Event, Booking
from app.schemas import (
    UserRegister,
    UserResponse,
    UserLogin,
    TokenResponse,
    EventCreate,
    EventResponse,
    AddSeatsRequest
)
from app.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.dependencies import get_current_user, require_admin
from app.booking_routes import router as booking_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Event Ticket Booking System",
    description="Event management and ticket booking API",
    version="1.0.0"
)

app.include_router(booking_router)


# ==========================================
# AUTHENTICATION
# ==========================================


@app.post(
    "/api/auth/register",
    status_code=201,
    response_model=UserResponse
)
def register_user(
    user: UserRegister,
    db: Session = Depends(get_db)
):
    new_user = User(
        name=user.name,
        email=user.email.lower(),
        password_hash=hash_password(user.password),
        role="user"
    )

    db.add(new_user)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    db.refresh(new_user)

    return new_user


@app.post(
    "/api/auth/login",
    response_model=TokenResponse
)
def login_user(
    credentials: UserLogin,
    db: Session = Depends(get_db)
):
    user = db.scalar(
        select(User).where(
            User.email == credentials.email.lower()
        )
    )

    if user is None or not verify_password(
        credentials.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@app.get(
    "/api/auth/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


@app.get("/api/auth/admin")
def admin_access(
    current_user: User = Depends(require_admin)
):
    return {"message": "Admin access granted"}


# ==========================================
# EVENT MANAGEMENT
# ==========================================


@app.post(
    "/api/events",
    status_code=201,
    response_model=EventResponse
)
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    new_event = Event(**event.model_dump())

    db.add(new_event)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Event code already exists"
        )

    db.refresh(new_event)

    return new_event


# View upcoming events

@app.get(
    "/api/events",
    response_model=list[EventResponse]
)
def get_upcoming_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    current_time = datetime.now(
        timezone.utc
    ).replace(tzinfo=None)

    events = db.scalars(
        select(Event)
        .where(Event.event_datetime > current_time)
        .order_by(Event.event_datetime, Event.id)
    ).all()

    return events


# Search and filter events

@app.get(
    "/api/events/search",
    response_model=list[EventResponse]
)
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    current_time = datetime.now(
        timezone.utc
    ).replace(tzinfo=None)

    query = select(Event).where(
        Event.event_datetime > current_time
    )

    if name:
        query = query.where(
            Event.name.icontains(
                name,
                autoescape=True
            )
        )

    if venue:
        query = query.where(
            Event.venue.icontains(
                venue,
                autoescape=True
            )
        )

    if category:
        query = query.where(
            Event.category.icontains(
                category,
                autoescape=True
            )
        )

    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise HTTPException(
                status_code=422,
                detail="Minimum price cannot exceed maximum price"
            )

    if min_price is not None:
        query = query.where(
            Event.ticket_price >= min_price
        )

    if max_price is not None:
        query = query.where(
            Event.ticket_price <= max_price
        )

    if start_date is not None:

        if start_date.tzinfo is None:
            raise HTTPException(
                status_code=422,
                detail="Start date must include timezone"
            )

        start_date = start_date.astimezone(
            timezone.utc
        ).replace(tzinfo=None)

        query = query.where(
            Event.event_datetime >= start_date
        )

    if end_date is not None:

        if end_date.tzinfo is None:
            raise HTTPException(
                status_code=422,
                detail="End date must include timezone"
            )

        end_date = end_date.astimezone(
            timezone.utc
        ).replace(tzinfo=None)

        query = query.where(
            Event.event_datetime <= end_date
        )

    if start_date is not None and end_date is not None:

        if start_date > end_date:
            raise HTTPException(
                status_code=422,
                detail="Start date cannot exceed end date"
            )

    query = query.order_by(
        Event.event_datetime,
        Event.id
    )

    return db.scalars(query).all()


# Update event

@app.put(
    "/api/events/{event_id}",
    response_model=EventResponse
)
def update_event(
    event_id: int,
    event: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    existing_event = db.get(Event, event_id)

    if existing_event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    updated_data = event.model_dump(
        exclude={"available_seats"}
    )

    for field, value in updated_data.items():
        setattr(existing_event, field, value)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Event code already exists"
        )

    db.refresh(existing_event)

    return existing_event


# Delete event

@app.delete(
    "/api/events/{event_id}",
    status_code=204
)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    existing_event = db.get(Event, event_id)

    if existing_event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    existing_booking = db.scalar(
        select(Booking)
        .where(Booking.event_id == event_id)
        .limit(1)
    )

    if existing_booking is not None:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete an event with booking history"
        )

    try:
        db.delete(existing_event)
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Cannot delete an event with booking history"
        )

    return Response(status_code=204)


# Add available seats

@app.post(
    "/api/events/{event_id}/add-seats",
    response_model=EventResponse
)
def add_event_seats(
    event_id: int,
    request: AddSeatsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    statement = (
        update(Event)
        .where(Event.id == event_id)
        .values(
            available_seats=(
                Event.available_seats + request.seats
            )
        )
    )

    result = db.execute(statement)

    if result.rowcount == 0:
        db.rollback()

        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    db.commit()

    return db.get(Event, event_id)

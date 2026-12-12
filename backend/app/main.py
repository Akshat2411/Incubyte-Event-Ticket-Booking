
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import select
from datetime import datetime, timezone
from app.models import Event
from app.schemas import EventCreate, EventResponse
from app.database import Base, engine, get_db
from app.models import User
from app.schemas import UserRegister, UserResponse
from app.schemas import UserLogin, TokenResponse
from app.security import hash_password
from app.security import verify_password, create_access_token
from app.dependencies import get_current_user, require_admin

Base.metadata.create_all(bind=engine)

app = FastAPI()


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


from datetime import datetime, timezone
from decimal import Decimal

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator,
    field_serializer
)


class UserRegister(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    model_config = ConfigDict(from_attributes=True)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class EventCreate(BaseModel):
    event_code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=150)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=100)

    event_datetime: datetime

    ticket_price: Decimal = Field(
        ge=0,
        max_digits=10,
        decimal_places=2
    )

    available_seats: int = Field(
        ge=0,
        strict=True
    )

    @field_validator("event_datetime")
    @classmethod
    def normalize_datetime(cls, value):
        if value.tzinfo is None:
            raise ValueError(
                "Event datetime must include timezone"
            )

        return value.astimezone(
            timezone.utc
        ).replace(tzinfo=None)


class EventResponse(BaseModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    event_datetime: datetime
    ticket_price: Decimal
    available_seats: int

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("event_datetime")
    def serialize_datetime(self, value):
        return value.replace(
            tzinfo=timezone.utc
        ).isoformat()


class AddSeatsRequest(BaseModel):
    seats: int = Field(gt=0, strict=True)


class BookingRequest(BaseModel):
    tickets: int = Field(ge=1, strict=True)


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booking_datetime: datetime
    status: str

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("booking_datetime")
    def serialize_booking_datetime(self, value):
        return value.replace(
            tzinfo=timezone.utc
        ).isoformat()

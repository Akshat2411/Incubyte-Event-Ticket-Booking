
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import Base, engine, get_db
from app.models import User
from app.schemas import UserRegister, UserResponse
from app.security import hash_password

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

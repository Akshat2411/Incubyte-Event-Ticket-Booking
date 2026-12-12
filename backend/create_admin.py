
from getpass import getpass
from sqlalchemy import select

from app.database import Base, engine, SessionLocal
from app.models import User
from app.security import hash_password
from app.schemas import UserRegister

Base.metadata.create_all(bind=engine)


def create_admin():
    name = input("Enter admin name: ")
    email = input("Enter admin email: ")
    password = getpass("Enter admin password: ")

    details = UserRegister(
        name=name,
        email=email,
        password=password
    )

    with SessionLocal() as db:
        existing_user = db.scalar(
            select(User).where(
                User.email == details.email.lower()
            )
        )

        if existing_user:
            print("Email already registered")
            return

        admin = User(
            name=details.name,
            email=details.email.lower(),
            password_hash=hash_password(details.password),
            role="admin"
        )

        db.add(admin)
        db.commit()

        print("Admin created successfully")


if __name__ == "__main__":
    create_admin()

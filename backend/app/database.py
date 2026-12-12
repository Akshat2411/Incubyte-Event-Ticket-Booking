
from pathlib import Path
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, DeclarativeBase


# Database location

DB_PATH = Path(__file__).resolve().parent.parent / "booking.db"

DATABASE_URL = f"sqlite:///{DB_PATH.as_posix()}"


# Database engine

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)


# Enable SQLite foreign key constraints

@event.listens_for(engine, "connect")
def enable_foreign_keys(
    dbapi_connection,
    connection_record
):
    cursor = dbapi_connection.cursor()

    cursor.execute("PRAGMA foreign_keys=ON")

    cursor.close()


# Database session

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False
)


# Base class for database models

class Base(DeclarativeBase):
    pass


# Database dependency

def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings

# Синхронный engine (не async)
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={
        "connect_timeout": 30,
    }
)

# Синхронная сессия
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

# Синхронная функция get_db
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import settings


connect_args = {"check_same_thread": False} if settings.database_url.startswith(
    "sqlite"
) else {}

engine = create_engine(settings.database_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def init_db() -> None:
    Base.metadata.create_all(bind=engine)

    if settings.admin_email and settings.admin_password:
        from app.auth import hash_password
        from app.models import User, UserRole

        db = SessionLocal()
        try:
            existing = db.query(User).filter(User.email == settings.admin_email).first()
            if not existing:
                admin = User(
                    name="Admin",
                    email=settings.admin_email,
                    password_hash=hash_password(settings.admin_password),
                    role=UserRole.ADMIN,
                )
                db.add(admin)
                db.commit()
        finally:
            db.close()

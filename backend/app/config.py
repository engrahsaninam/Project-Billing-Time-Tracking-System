from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./app.db"
    jwt_secret: str = "dev-secret"
    jwt_expires_minutes: int = 60 * 24 * 7
    admin_email: str | None = None
    admin_password: str | None = None

    class Config:
        env_file = ".env"


settings = Settings()

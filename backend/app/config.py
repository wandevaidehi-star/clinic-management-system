from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List
import os


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./clinic.db"
    SECRET_KEY: str = "your-secret-key-change-in-production-abc123xyz"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    FRONTEND_URL: str = ""

    @property
    def database_url(self) -> str:
        """Return DATABASE_URL, converting postgres:// to postgresql:// for SQLAlchemy."""
        url = os.getenv("DATABASE_URL", self.DATABASE_URL)
        if url and url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql://", 1)
        return url

    @property
    def cors_origins(self) -> List[str]:
        origins = [
            "http://localhost:5173",
            "http://localhost:5174",
        ]
        # Add FRONTEND_URL from env (may be empty locally)
        fe_url = os.getenv("FRONTEND_URL", self.FRONTEND_URL)
        if fe_url and fe_url not in origins:
            origins.append(fe_url)
        return origins

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings():
    return Settings()
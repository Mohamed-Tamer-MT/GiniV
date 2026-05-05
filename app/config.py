from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "AI Media Platform"
    app_env: Literal["local", "staging", "production", "test"] = "local"
    api_v1_prefix: str = "/v1"
    base_url: str = "http://localhost:8000"
    legacy_api_enabled: bool = True
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://localhost:8501"]
    )

    database_url: str = Field(
        default="sqlite+aiosqlite:///./data/app.db",
        validation_alias=AliasChoices("DATABASE_URL", "SQLALCHEMY_DATABASE_URL"),
    )
    redis_url: str = "redis://localhost:6379/0"

    jwt_secret: str = Field(
        default="change-me-in-env-at-least-32-bytes-long",
        validation_alias=AliasChoices("JWT_SECRET", "SECRET"),
    )
    access_token_lifetime_seconds: int = 3600

    media_backend: Literal["local", "imagekit"] = "local"
    local_media_dir: Path = BASE_DIR / "data" / "media"
    local_media_url_path: str = "/media"
    max_upload_size_bytes: int = 50 * 1024 * 1024

    imagekit_private_key: str | None = None
    imagekit_public_key: str | None = None
    imagekit_url_endpoint: str | None = Field(
        default=None,
        validation_alias=AliasChoices("IMAGEKIT_URL_ENDPOINT", "IMAGEKIT_URL"),
    )

    enable_ai_enrichment: bool = True
    queue_name: str = "media-platform"


@lru_cache
def get_settings() -> Settings:
    return Settings()

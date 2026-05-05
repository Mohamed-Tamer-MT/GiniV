import uuid

from fastapi_users import schemas

from app.models import UserRole


class UserRead(schemas.BaseUser[uuid.UUID]):
    role: UserRole
    display_name: str | None = None
    handle: str | None = None
    bio: str | None = None


class UserCreate(schemas.BaseUserCreate):
    display_name: str | None = None
    handle: str | None = None
    bio: str | None = None


class UserUpdate(schemas.BaseUserUpdate):
    display_name: str | None = None
    handle: str | None = None
    bio: str | None = None

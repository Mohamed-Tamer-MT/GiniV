from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.router import api_router
from app.auth import auth_backend, fastapi_users
from app.config import get_settings
from app.domains.identity.schemas import UserCreate, UserRead, UserUpdate
from app.legacy import router as legacy_router
from app.logging import configure_logging


settings = get_settings()
configure_logging()


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.local_media_dir.mkdir(parents=True, exist_ok=True)
    yield


def create_app() -> FastAPI:
    settings.local_media_dir.mkdir(parents=True, exist_ok=True)
    application = FastAPI(title=settings.app_name, lifespan=lifespan)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.mount(
        settings.local_media_url_path,
        StaticFiles(directory=settings.local_media_dir, check_dir=False),
        name="media",
    )

    application.include_router(api_router, prefix=settings.api_v1_prefix)
    application.include_router(
        fastapi_users.get_auth_router(auth_backend),
        prefix="/auth/jwt",
        tags=["auth"],
    )
    application.include_router(
        fastapi_users.get_register_router(UserRead, UserCreate),
        prefix="/auth",
        tags=["auth"],
    )
    application.include_router(
        fastapi_users.get_reset_password_router(),
        prefix="/auth",
        tags=["auth"],
    )
    application.include_router(
        fastapi_users.get_verify_router(UserRead),
        prefix="/auth",
        tags=["auth"],
    )
    application.include_router(
        fastapi_users.get_users_router(UserRead, UserUpdate),
        prefix="/users",
        tags=["users"],
    )

    application.include_router(
        fastapi_users.get_auth_router(auth_backend),
        prefix=f"{settings.api_v1_prefix}/auth/jwt",
        tags=["auth"],
    )
    application.include_router(
        fastapi_users.get_register_router(UserRead, UserCreate),
        prefix=f"{settings.api_v1_prefix}/auth",
        tags=["auth"],
    )
    application.include_router(
        fastapi_users.get_users_router(UserRead, UserUpdate),
        prefix=f"{settings.api_v1_prefix}/users",
        tags=["users"],
    )

    if settings.legacy_api_enabled:
        application.include_router(legacy_router)

    return application


app = create_app()

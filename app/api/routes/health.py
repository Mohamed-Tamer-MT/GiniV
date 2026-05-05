from fastapi import APIRouter

from app.database import ping_database


router = APIRouter()


@router.get("/health")
async def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/ready")
async def readiness() -> dict[str, str]:
    await ping_database()
    return {"status": "ready"}

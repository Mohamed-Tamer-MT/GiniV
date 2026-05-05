from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import current_active_user
from app.database import get_async_session
from app.domains.posts.schemas import FeedPage
from app.models import User
from app.services.posts import home_feed


router = APIRouter()


@router.get("/home", response_model=FeedPage)
async def get_home_feed(
    cursor: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=50),
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    return await home_feed(session, user, cursor, limit)

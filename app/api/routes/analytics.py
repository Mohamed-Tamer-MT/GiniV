from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import current_active_user
from app.database import get_async_session
from app.domains.social.schemas import AnalyticsOverview
from app.models import User
from app.services.social import creator_analytics


router = APIRouter()


@router.get("/creator/overview", response_model=AnalyticsOverview)
async def creator_overview(
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    return await creator_analytics(session, user)

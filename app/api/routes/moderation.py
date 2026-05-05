from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_roles
from app.database import get_async_session
from app.models import User, UserRole
from app.services.social import moderation_queue


router = APIRouter()


@router.get("/reports")
async def reports(
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(require_roles(UserRole.MODERATOR, UserRole.ADMIN)),
) -> list[dict]:
    rows = await moderation_queue(session)
    return [
        {
            "id": str(row.id),
            "post_id": str(row.post_id),
            "reporter_id": str(row.reporter_id),
            "reason": row.reason,
            "details": row.details,
            "status": row.status.value,
            "created_at": row.created_at.isoformat(),
        }
        for row in rows
    ]

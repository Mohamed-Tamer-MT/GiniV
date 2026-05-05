from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import current_active_user
from app.database import get_async_session
from app.domains.social.schemas import NotificationRead
from app.models import User
from app.services.social import list_notifications


router = APIRouter()


@router.get("", response_model=list[NotificationRead])
async def get_notifications(
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> list[dict]:
    rows = await list_notifications(session, user)
    return [
        {
            "id": row.id,
            "type": row.type.value,
            "payload": row.payload,
            "created_at": row.created_at,
            "read_at": row.read_at,
        }
        for row in rows
    ]

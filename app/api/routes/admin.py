from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_roles
from app.database import get_async_session
from app.models import Post, User, UserRole


router = APIRouter()


@router.get("/overview")
async def overview(
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(require_roles(UserRole.ADMIN)),
) -> dict[str, int]:
    total_users = await session.scalar(select(func.count(User.id)))
    total_posts = await session.scalar(select(func.count(Post.id)))
    return {
        "total_users": total_users or 0,
        "total_posts": total_posts or 0,
    }

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import current_active_user
from app.database import get_async_session
from app.domains.identity.schemas import UserRead
from app.domains.social.schemas import CommentCreate, CommentRead, ReportCreate
from app.models import User
from app.services.social import add_comment, bookmark_post, follow_user, like_post, list_comments, remove_bookmark, report_post, unfollow_user, unlike_post


router = APIRouter()


@router.post("/posts/{post_id}/likes")
async def like(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool]:
    await like_post(session, post_id, user)
    return {"success": True}


@router.delete("/posts/{post_id}/likes")
async def unlike(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool]:
    await unlike_post(session, post_id, user)
    return {"success": True}


@router.post("/posts/{post_id}/bookmarks")
async def bookmark(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool]:
    await bookmark_post(session, post_id, user)
    return {"success": True}


@router.delete("/posts/{post_id}/bookmarks")
async def unbookmark(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool]:
    await remove_bookmark(session, post_id, user)
    return {"success": True}


@router.get("/posts/{post_id}/comments", response_model=list[CommentRead])
async def comments(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> list[dict]:
    rows = await list_comments(session, post_id)
    return [
        {
            "id": row.id,
            "post_id": row.post_id,
            "body": row.body,
            "created_at": row.created_at,
            "author": UserRead.model_validate(row.author),
        }
        for row in rows
    ]


@router.post("/posts/{post_id}/comments", response_model=CommentRead)
async def comment(
    post_id: uuid.UUID,
    payload: CommentCreate,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    row = await add_comment(session, post_id, payload.body, user)
    return {
        "id": row.id,
        "post_id": row.post_id,
        "body": row.body,
        "created_at": row.created_at,
        "author": UserRead.model_validate(user),
    }


@router.post("/users/{user_id}/follow")
async def follow(
    user_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool]:
    await follow_user(session, user_id, user)
    return {"success": True}


@router.delete("/users/{user_id}/follow")
async def unfollow(
    user_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool]:
    await unfollow_user(session, user_id, user)
    return {"success": True}


@router.post("/posts/{post_id}/report")
async def report(
    post_id: uuid.UUID,
    payload: ReportCreate,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool]:
    await report_post(session, post_id, user, payload.reason, payload.details)
    return {"success": True}

import uuid

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import current_active_user
from app.database import get_async_session
from app.domains.posts.schemas import PostRead
from app.models import PostVisibility, User
from app.services.posts import create_post_from_upload, delete_post, get_post, recommendations, search_posts


router = APIRouter()


@router.post("", response_model=PostRead)
async def create_post(
    file: UploadFile = File(...),
    caption: str = Form(""),
    visibility: PostVisibility = Form(PostVisibility.PUBLIC),
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    return await create_post_from_upload(session, user, file, caption, visibility)


@router.get("/search/query")
async def search(
    q: str = Query(..., min_length=1),
    limit: int = Query(20, ge=1, le=50),
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    return await search_posts(session, user, q, limit)


@router.get("/recommendations/for-you")
async def for_you(
    limit: int = Query(20, ge=1, le=50),
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    return await recommendations(session, user, limit)


@router.get("/{post_id}", response_model=PostRead)
async def read_post(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    return await get_post(session, post_id, user)


@router.delete("/{post_id}")
async def remove_post(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool | str]:
    await delete_post(session, post_id, user)
    return {"success": True, "message": "Post deleted successfully"}

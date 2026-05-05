from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import current_active_user
from app.database import get_async_session
from app.domains.posts.schemas import LegacyFeedResponse
from app.models import PostVisibility, User
from app.services.posts import create_post_from_upload, delete_post, home_feed


router = APIRouter()


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    caption: str = Form(""),
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    post = await create_post_from_upload(
        session=session,
        user=user,
        uploaded_file=file,
        caption=caption,
        visibility=PostVisibility.PUBLIC,
    )
    return post


@router.get("/feed", response_model=LegacyFeedResponse)
async def get_feed(
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict:
    feed = await home_feed(session, user, cursor=None, limit=50)
    legacy_posts = []
    for item in feed["items"]:
        media = item["media"][0] if item["media"] else None
        if media is None:
            continue
        legacy_posts.append(
            {
                "id": str(item["id"]),
                "user_id": str(item["author"]["id"]),
                "caption": item["caption"],
                "url": media["public_url"],
                "file_type": media["kind"].value,
                "file_name": media["original_filename"],
                "created_at": item["created_at"].isoformat(),
                "is_owner": item["is_owner"],
                "email": item["author"]["email"],
            }
        )
    return {"posts": legacy_posts}


@router.delete("/posts/{post_id}")
async def legacy_delete_post(
    post_id: str,
    session: AsyncSession = Depends(get_async_session),
    user: User = Depends(current_active_user),
) -> dict[str, bool | str]:
    await delete_post(session, post_id, user)
    return {"success": True, "message": "Post deleted successfully"}

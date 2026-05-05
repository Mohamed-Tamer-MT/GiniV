import os
import tempfile
import uuid
from datetime import UTC, datetime

from fastapi import HTTPException, UploadFile, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import Select, and_, false, func, or_, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import get_settings
from app.models import Bookmark, Comment, Follow, MediaAsset, MediaKind, MediaProcessingState, Post, PostLike, PostMedia, PostStatus, PostVisibility, User
from app.pagination import decode_cursor, encode_cursor
from app.services.queue import enqueue_media_intelligence_job
from app.storage import allowed_upload, get_storage_service


settings = get_settings()


async def _count_by_post_ids(
    session: AsyncSession,
    model,
    post_ids: list[uuid.UUID],
) -> dict[uuid.UUID, int]:
    if not post_ids:
        return {}

    result = await session.execute(
        select(model.post_id, func.count(model.post_id))
        .where(model.post_id.in_(post_ids))
        .group_by(model.post_id)
    )
    return {post_id: count for post_id, count in result.all()}


async def _serialize_post(session: AsyncSession, post: Post, viewer: User) -> dict:
    post_ids = [post.id]
    like_counts = await _count_by_post_ids(session, PostLike, post_ids)
    comment_counts = await _count_by_post_ids(session, Comment, post_ids)
    bookmark_counts = await _count_by_post_ids(session, Bookmark, post_ids)

    media = []
    for link in sorted(post.media_links, key=lambda item: item.sort_order):
        asset = link.media_asset
        media.append(
            {
                "id": asset.id,
                "kind": asset.kind,
                "public_url": asset.public_url,
                "original_filename": asset.original_filename,
                "mime_type": asset.mime_type,
                "size_bytes": asset.size_bytes,
                "processing_state": asset.processing_state,
                "moderation_state": asset.moderation_state,
                "intelligence": None
                if asset.intelligence is None
                else {
                    "generated_caption": asset.intelligence.generated_caption,
                    "alt_text": asset.intelligence.alt_text,
                    "ocr_text": asset.intelligence.ocr_text,
                    "transcript_text": asset.intelligence.transcript_text,
                    "tags": asset.intelligence.tags,
                    "safety_score": asset.intelligence.safety_score,
                },
            }
        )

    return {
        "id": post.id,
        "caption": post.caption,
        "visibility": post.visibility,
        "status": post.status,
        "created_at": post.created_at,
        "published_at": post.published_at,
        "is_owner": post.author_id == viewer.id,
        "author": {
            "id": post.author.id,
            "email": post.author.email,
            "display_name": post.author.display_name,
            "handle": post.author.handle,
            "role": post.author.role,
        },
        "media": media,
        "counts": {
            "likes": like_counts.get(post.id, 0),
            "comments": comment_counts.get(post.id, 0),
            "bookmarks": bookmark_counts.get(post.id, 0),
        },
    }


async def create_post_from_upload(
    session: AsyncSession,
    user: User,
    uploaded_file: UploadFile,
    caption: str,
    visibility: PostVisibility,
) -> dict:
    if not allowed_upload(uploaded_file.content_type):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only image and video uploads are supported",
        )

    temp_file_path: str | None = None

    try:
        suffix = os.path.splitext(uploaded_file.filename or "")[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            temp_file_path = temp_file.name
            while chunk := uploaded_file.file.read(1024 * 1024):
                temp_file.write(chunk)

        file_size = os.path.getsize(temp_file_path)
        if file_size > settings.max_upload_size_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Upload exceeds the configured size limit",
            )

        storage = get_storage_service()
        stored = await run_in_threadpool(
            storage.upload_file,
            temp_file_path,
            uploaded_file.filename or "upload.bin",
        )

        media_kind = (
            MediaKind.VIDEO
            if uploaded_file.content_type and uploaded_file.content_type.startswith("video/")
            else MediaKind.IMAGE
        )
        now = datetime.now(UTC)
        post = Post(
            author_id=user.id,
            caption=caption.strip() or None,
            visibility=visibility,
            status=PostStatus.PUBLISHED,
            published_at=now,
        )
        session.add(post)
        await session.flush()

        media_asset = MediaAsset(
            owner_id=user.id,
            kind=media_kind,
            storage_backend=stored.backend,
            storage_key=stored.storage_key,
            public_url=stored.public_url,
            original_filename=uploaded_file.filename or stored.file_name,
            mime_type=uploaded_file.content_type or "application/octet-stream",
            size_bytes=file_size,
            processing_state=MediaProcessingState.PENDING,
        )
        session.add(media_asset)
        await session.flush()

        session.add(PostMedia(post_id=post.id, media_asset_id=media_asset.id, sort_order=0))
        await session.commit()

        await enqueue_media_intelligence_job(media_asset.id)
        return await get_post(session, post.id, user)
    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.unlink(temp_file_path)
        await uploaded_file.close()


async def get_post(session: AsyncSession, post_id: uuid.UUID | str, viewer: User) -> dict:
    if isinstance(post_id, str):
        post_id = uuid.UUID(post_id)

    result = await session.execute(
        select(Post)
        .where(Post.id == post_id, Post.deleted_at.is_(None))
        .options(
            selectinload(Post.author),
            selectinload(Post.media_links).selectinload(PostMedia.media_asset).selectinload(MediaAsset.intelligence),
        )
    )
    post = result.scalar_one_or_none()
    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    return await _serialize_post(session, post, viewer)


async def delete_post(session: AsyncSession, post_id: uuid.UUID | str, user: User) -> None:
    if isinstance(post_id, str):
        post_id = uuid.UUID(post_id)

    result = await session.execute(
        select(Post).where(Post.id == post_id, Post.deleted_at.is_(None))
    )
    post = result.scalar_one_or_none()
    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    if post.author_id != user.id and not user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this post",
        )

    post.deleted_at = datetime.now(UTC)
    post.status = PostStatus.DELETED
    await session.commit()


async def home_feed(
    session: AsyncSession,
    user: User,
    cursor: str | None,
    limit: int,
) -> dict:
    followed_result = await session.execute(
        select(Follow.followed_id).where(Follow.follower_id == user.id)
    )
    followed_ids = set(followed_result.scalars().all())

    follower_clause = Post.author_id.in_(followed_ids) if followed_ids else false()
    visibility_filter = or_(
        Post.author_id == user.id,
        Post.visibility == PostVisibility.PUBLIC,
        and_(Post.visibility == PostVisibility.FOLLOWERS, follower_clause),
    )
    stmt: Select[tuple[Post]] = (
        select(Post)
        .where(
            Post.deleted_at.is_(None),
            Post.status == PostStatus.PUBLISHED,
            visibility_filter,
        )
        .options(
            selectinload(Post.author),
            selectinload(Post.media_links).selectinload(PostMedia.media_asset).selectinload(MediaAsset.intelligence),
        )
        .order_by(Post.published_at.desc(), Post.id.desc())
        .limit(limit + 1)
    )

    if cursor:
        cursor_published_at, cursor_post_id = decode_cursor(cursor)
        stmt = stmt.where(tuple_(Post.published_at, Post.id) < (cursor_published_at, cursor_post_id))

    result = await session.execute(stmt)
    posts = list(result.scalars().all())
    has_next = len(posts) > limit
    page_posts = posts[:limit]

    items = [await _serialize_post(session, post, user) for post in page_posts]
    next_cursor = None
    if has_next and page_posts[-1].published_at is not None:
        next_cursor = encode_cursor(page_posts[-1].published_at, page_posts[-1].id)

    return {"items": items, "next_cursor": next_cursor}


async def search_posts(session: AsyncSession, user: User, query: str, limit: int) -> dict:
    like_query = f"%{query.lower()}%"
    result = await session.execute(
        select(Post)
        .join(User, Post.author_id == User.id)
        .where(
            Post.deleted_at.is_(None),
            Post.status == PostStatus.PUBLISHED,
            or_(
                func.lower(func.coalesce(Post.caption, "")).like(like_query),
                func.lower(User.email).like(like_query),
                func.lower(func.coalesce(User.handle, "")).like(like_query),
            ),
        )
        .options(
            selectinload(Post.author),
            selectinload(Post.media_links).selectinload(PostMedia.media_asset).selectinload(MediaAsset.intelligence),
        )
        .order_by(Post.published_at.desc(), Post.id.desc())
        .limit(limit)
    )
    posts = list(result.scalars().all())
    return {"items": [await _serialize_post(session, post, user) for post in posts]}


async def recommendations(session: AsyncSession, user: User, limit: int) -> dict:
    result = await session.execute(
        select(Post)
        .where(
            Post.deleted_at.is_(None),
            Post.status == PostStatus.PUBLISHED,
            Post.author_id != user.id,
            Post.visibility == PostVisibility.PUBLIC,
        )
        .options(
            selectinload(Post.author),
            selectinload(Post.media_links).selectinload(PostMedia.media_asset).selectinload(MediaAsset.intelligence),
        )
        .order_by(Post.published_at.desc(), Post.id.desc())
        .limit(limit)
    )
    posts = list(result.scalars().all())
    return {"items": [await _serialize_post(session, post, user) for post in posts]}

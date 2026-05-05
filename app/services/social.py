import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import Bookmark, Comment, Follow, Notification, NotificationType, Post, PostLike, PostReport, ReportStatus, User


async def _get_post_or_404(session: AsyncSession, post_id: uuid.UUID) -> Post:
    result = await session.execute(
        select(Post).where(Post.id == post_id, Post.deleted_at.is_(None))
    )
    post = result.scalar_one_or_none()
    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    return post


async def create_notification(
    session: AsyncSession,
    recipient_id: uuid.UUID,
    actor_id: uuid.UUID | None,
    notification_type: NotificationType,
    post_id: uuid.UUID | None = None,
    payload: dict | None = None,
) -> None:
    if recipient_id == actor_id:
        return
    session.add(
        Notification(
            recipient_id=recipient_id,
            actor_id=actor_id,
            post_id=post_id,
            type=notification_type,
            payload=payload or {},
        )
    )


async def like_post(session: AsyncSession, post_id: uuid.UUID, user: User) -> None:
    post = await _get_post_or_404(session, post_id)
    existing = await session.execute(
        select(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == user.id)
    )
    if existing.scalar_one_or_none() is None:
        session.add(PostLike(post_id=post_id, user_id=user.id))
        await create_notification(
            session,
            recipient_id=post.author_id,
            actor_id=user.id,
            notification_type=NotificationType.LIKE,
            post_id=post.id,
        )
        await session.commit()


async def unlike_post(session: AsyncSession, post_id: uuid.UUID, user: User) -> None:
    result = await session.execute(
        select(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == user.id)
    )
    like = result.scalar_one_or_none()
    if like is not None:
        await session.delete(like)
        await session.commit()


async def bookmark_post(session: AsyncSession, post_id: uuid.UUID, user: User) -> None:
    await _get_post_or_404(session, post_id)
    existing = await session.execute(
        select(Bookmark).where(Bookmark.post_id == post_id, Bookmark.user_id == user.id)
    )
    if existing.scalar_one_or_none() is None:
        session.add(Bookmark(post_id=post_id, user_id=user.id))
        await session.commit()


async def remove_bookmark(session: AsyncSession, post_id: uuid.UUID, user: User) -> None:
    result = await session.execute(
        select(Bookmark).where(Bookmark.post_id == post_id, Bookmark.user_id == user.id)
    )
    bookmark = result.scalar_one_or_none()
    if bookmark is not None:
        await session.delete(bookmark)
        await session.commit()


async def add_comment(session: AsyncSession, post_id: uuid.UUID, body: str, user: User) -> Comment:
    post = await _get_post_or_404(session, post_id)
    comment = Comment(post_id=post_id, author_id=user.id, body=body.strip())
    session.add(comment)
    await create_notification(
        session,
        recipient_id=post.author_id,
        actor_id=user.id,
        notification_type=NotificationType.COMMENT,
        post_id=post.id,
        payload={"body_preview": body[:120]},
    )
    await session.commit()
    await session.refresh(comment)
    return comment


async def list_comments(session: AsyncSession, post_id: uuid.UUID) -> list[Comment]:
    await _get_post_or_404(session, post_id)
    result = await session.execute(
        select(Comment)
        .where(Comment.post_id == post_id, Comment.deleted_at.is_(None))
        .options(selectinload(Comment.author))
        .order_by(Comment.created_at.asc())
    )
    return list(result.scalars().all())


async def follow_user(session: AsyncSession, target_user_id: uuid.UUID, user: User) -> None:
    if target_user_id == user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot follow yourself")
    existing = await session.execute(
        select(Follow).where(
            Follow.follower_id == user.id,
            Follow.followed_id == target_user_id,
        )
    )
    if existing.scalar_one_or_none() is None:
        session.add(Follow(follower_id=user.id, followed_id=target_user_id))
        await create_notification(
            session,
            recipient_id=target_user_id,
            actor_id=user.id,
            notification_type=NotificationType.FOLLOW,
        )
        await session.commit()


async def unfollow_user(session: AsyncSession, target_user_id: uuid.UUID, user: User) -> None:
    result = await session.execute(
        select(Follow).where(
            Follow.follower_id == user.id,
            Follow.followed_id == target_user_id,
        )
    )
    follow = result.scalar_one_or_none()
    if follow is not None:
        await session.delete(follow)
        await session.commit()


async def report_post(
    session: AsyncSession,
    post_id: uuid.UUID,
    user: User,
    reason: str,
    details: str | None,
) -> None:
    await _get_post_or_404(session, post_id)
    session.add(
        PostReport(
            post_id=post_id,
            reporter_id=user.id,
            reason=reason,
            details=details,
        )
    )
    await session.commit()


async def list_notifications(session: AsyncSession, user: User) -> list[Notification]:
    result = await session.execute(
        select(Notification)
        .where(Notification.recipient_id == user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
    )
    return list(result.scalars().all())


async def creator_analytics(session: AsyncSession, user: User) -> dict:
    posts_count = await session.scalar(
        select(func.count(Post.id)).where(Post.author_id == user.id, Post.deleted_at.is_(None))
    )
    likes_received = await session.scalar(
        select(func.count(PostLike.id))
        .join(Post, PostLike.post_id == Post.id)
        .where(Post.author_id == user.id, Post.deleted_at.is_(None))
    )
    comments_received = await session.scalar(
        select(func.count(Comment.id))
        .join(Post, Comment.post_id == Post.id)
        .where(Post.author_id == user.id, Post.deleted_at.is_(None))
    )
    bookmarks_received = await session.scalar(
        select(func.count(Bookmark.id))
        .join(Post, Bookmark.post_id == Post.id)
        .where(Post.author_id == user.id, Post.deleted_at.is_(None))
    )
    return {
        "total_posts": posts_count or 0,
        "total_likes_received": likes_received or 0,
        "total_comments_received": comments_received or 0,
        "total_bookmarks_received": bookmarks_received or 0,
    }


async def moderation_queue(session: AsyncSession) -> list[PostReport]:
    result = await session.execute(
        select(PostReport)
        .where(PostReport.status == ReportStatus.OPEN)
        .order_by(PostReport.created_at.asc())
        .limit(100)
    )
    return list(result.scalars().all())

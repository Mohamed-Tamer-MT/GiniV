import uuid
from datetime import datetime

from pydantic import BaseModel

from app.domains.identity.schemas import UserRead


class CommentCreate(BaseModel):
    body: str


class CommentRead(BaseModel):
    id: uuid.UUID
    post_id: uuid.UUID
    body: str
    created_at: datetime
    author: UserRead


class NotificationRead(BaseModel):
    id: uuid.UUID
    type: str
    payload: dict
    created_at: datetime
    read_at: datetime | None = None


class AnalyticsOverview(BaseModel):
    total_posts: int
    total_likes_received: int
    total_comments_received: int
    total_bookmarks_received: int


class ReportCreate(BaseModel):
    reason: str
    details: str | None = None

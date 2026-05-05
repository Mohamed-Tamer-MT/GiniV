import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models import MediaKind, MediaProcessingState, ModerationState, PostStatus, PostVisibility, UserRole


class PostCreate(BaseModel):
    caption: str = ""
    visibility: PostVisibility = PostVisibility.PUBLIC


class PostAuthorRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    display_name: str | None = None
    handle: str | None = None
    role: UserRole


class MediaIntelligenceRead(BaseModel):
    generated_caption: str | None = None
    alt_text: str | None = None
    ocr_text: str | None = None
    transcript_text: str | None = None
    tags: list[str] = Field(default_factory=list)
    safety_score: float | None = None


class MediaAssetRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    kind: MediaKind
    public_url: str
    original_filename: str
    mime_type: str
    size_bytes: int
    processing_state: MediaProcessingState
    moderation_state: ModerationState
    intelligence: MediaIntelligenceRead | None = None


class PostCounts(BaseModel):
    likes: int = 0
    comments: int = 0
    bookmarks: int = 0


class PostRead(BaseModel):
    id: uuid.UUID
    caption: str | None = None
    visibility: PostVisibility
    status: PostStatus
    created_at: datetime
    published_at: datetime | None = None
    is_owner: bool = False
    author: PostAuthorRead
    media: list[MediaAssetRead]
    counts: PostCounts


class FeedPage(BaseModel):
    items: list[PostRead]
    next_cursor: str | None = None


class LegacyFeedItem(BaseModel):
    id: str
    user_id: str
    caption: str | None = None
    url: str
    file_type: str
    file_name: str
    created_at: str
    is_owner: bool
    email: str


class LegacyFeedResponse(BaseModel):
    posts: list[LegacyFeedItem]

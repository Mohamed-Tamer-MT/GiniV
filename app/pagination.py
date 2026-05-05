import base64
from datetime import datetime
from uuid import UUID


def encode_cursor(published_at: datetime, post_id: UUID) -> str:
    raw = f"{published_at.isoformat()}|{post_id}"
    return base64.urlsafe_b64encode(raw.encode("utf-8")).decode("utf-8")


def decode_cursor(cursor: str) -> tuple[datetime, UUID]:
    raw = base64.urlsafe_b64decode(cursor.encode("utf-8")).decode("utf-8")
    published_at_raw, post_id_raw = raw.split("|", maxsplit=1)
    return datetime.fromisoformat(published_at_raw), UUID(post_id_raw)

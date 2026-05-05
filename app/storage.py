import shutil
import uuid
from dataclasses import dataclass
from pathlib import Path

from imagekitio import ImageKit

from app.config import get_settings
from app.models import MediaBackend


settings = get_settings()


@dataclass(slots=True)
class StoredMedia:
    backend: MediaBackend
    storage_key: str
    public_url: str
    file_name: str


class LocalStorageService:
    def upload_file(self, source_path: str | Path, original_filename: str) -> StoredMedia:
        settings.local_media_dir.mkdir(parents=True, exist_ok=True)
        extension = Path(original_filename).suffix
        storage_key = f"{uuid.uuid4()}{extension}"
        destination = settings.local_media_dir / storage_key
        shutil.copy2(source_path, destination)
        public_url = f"{settings.base_url.rstrip('/')}{settings.local_media_url_path}/{storage_key}"
        return StoredMedia(
            backend=MediaBackend.LOCAL,
            storage_key=storage_key,
            public_url=public_url,
            file_name=original_filename,
        )


class ImageKitStorageService:
    def __init__(self) -> None:
        if not settings.imagekit_private_key:
            raise RuntimeError("ImageKit settings are not configured")

        self.client = ImageKit(private_key=settings.imagekit_private_key)

    def upload_file(self, source_path: str | Path, original_filename: str) -> StoredMedia:
        with Path(source_path).open("rb") as uploaded:
            result = self.client.files.upload(
                file=uploaded,
                file_name=original_filename,
                use_unique_file_name=True,
                tags=["media-platform"],
                public_key=settings.imagekit_public_key,
            )

        return StoredMedia(
            backend=MediaBackend.IMAGEKIT,
            storage_key=getattr(result, "file_id", None) or result.name,
            public_url=result.url,
            file_name=result.name,
        )


def get_storage_service() -> LocalStorageService | ImageKitStorageService:
    if settings.media_backend == "imagekit":
        return ImageKitStorageService()
    return LocalStorageService()


def allowed_upload(content_type: str | None) -> bool:
    if not content_type:
        return False
    return content_type.startswith("image/") or content_type.startswith("video/")

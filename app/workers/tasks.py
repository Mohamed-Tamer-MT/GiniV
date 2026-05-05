import logging
import uuid
from pathlib import Path

from arq.connections import RedisSettings
from sqlalchemy import select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.config import get_settings
from app.models import MediaAsset, MediaIntelligence, MediaProcessingState, ModerationState


logger = logging.getLogger(__name__)
settings = get_settings()

engine_kwargs: dict[str, object] = {"future": True, "pool_pre_ping": True}
if settings.database_url.startswith("sqlite"):
    engine_kwargs["connect_args"] = {"check_same_thread": False}

worker_engine = create_async_engine(settings.database_url, **engine_kwargs)
worker_session_maker = async_sessionmaker(worker_engine, expire_on_commit=False)


def _generate_basic_tags(filename: str) -> list[str]:
    stem = Path(filename).stem
    parts = [part.strip().lower() for part in stem.replace("-", " ").replace("_", " ").split()]
    return [part for part in parts if part][:8]


async def process_media_asset(ctx: dict, media_asset_id: str) -> None:
    asset_uuid = uuid.UUID(media_asset_id)
    async with worker_session_maker() as session:
        result = await session.execute(
            select(MediaAsset).where(MediaAsset.id == asset_uuid)
        )
        asset = result.scalar_one_or_none()
        if asset is None:
            logger.warning("Media asset %s not found for enrichment", media_asset_id)
            return

        generated_caption = f"{asset.kind.value.title()} uploaded by creator"
        tags = _generate_basic_tags(asset.original_filename)

        if asset.intelligence is None:
            asset.intelligence = MediaIntelligence(
                media_asset_id=asset.id,
                generated_caption=generated_caption,
                alt_text=generated_caption,
                ocr_text=None,
                transcript_text=None,
                tags=tags,
                safety_score=0.98,
                provider="bootstrap-heuristic",
            )
        else:
            asset.intelligence.generated_caption = generated_caption
            asset.intelligence.alt_text = generated_caption
            asset.intelligence.tags = tags
            asset.intelligence.safety_score = 0.98
            asset.intelligence.provider = "bootstrap-heuristic"

        asset.processing_state = MediaProcessingState.READY
        asset.moderation_state = ModerationState.APPROVED
        await session.commit()


class WorkerSettings:
    functions = [process_media_asset]
    redis_settings = RedisSettings.from_dsn(settings.redis_url)

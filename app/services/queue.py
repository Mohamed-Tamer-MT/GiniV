import logging
import uuid
from inspect import isawaitable

from arq import create_pool
from arq.connections import RedisSettings

from app.config import get_settings


logger = logging.getLogger(__name__)
settings = get_settings()


async def enqueue_media_intelligence_job(media_asset_id: uuid.UUID) -> None:
    try:
        redis = await create_pool(RedisSettings.from_dsn(settings.redis_url))
        await redis.enqueue_job("process_media_asset", str(media_asset_id))
    except Exception as exc:
        logger.warning("Unable to enqueue media intelligence job: %s", exc)
    else:
        aclose = getattr(redis, "aclose", None)
        if callable(aclose):
            await aclose()
            return

        close = getattr(redis, "close", None)
        if callable(close):
            result = close()
            if isawaitable(result):
                await result

from app.auth import get_user_db
from app.database import async_session_maker, engine, get_async_session
from app.models import Base, MediaAsset, Post, User


async def create_db_and_tables() -> None:
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)

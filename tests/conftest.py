import asyncio

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.app import app
from app.db import create_db_and_tables
from app.database import engine
from app.models import Base


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture(autouse=True)
async def reset_db():
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.drop_all)
    await create_db_and_tables()
    yield


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as async_client:
        yield async_client

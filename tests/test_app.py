from io import BytesIO

import pytest


pytestmark = pytest.mark.asyncio


async def register_and_login(client, email: str, password: str) -> str:
    register_response = await client.post(
        "/auth/register",
        json={"email": email, "password": password},
    )
    assert register_response.status_code == 201

    login_response = await client.post(
        "/auth/jwt/login",
        data={"username": email, "password": password},
    )
    assert login_response.status_code == 200
    return login_response.json()["access_token"]


async def test_health(client):
    response = await client.get("/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


async def test_register_upload_feed_delete_flow(client):
    token = await register_and_login(client, "user@example.com", "Password123!")
    headers = {"Authorization": f"Bearer {token}"}

    upload_response = await client.post(
        "/upload",
        files={"file": ("demo.png", BytesIO(b"fake-image"), "image/png")},
        data={"caption": "hello world"},
        headers=headers,
    )
    assert upload_response.status_code == 200
    post_id = upload_response.json()["id"]

    feed_response = await client.get("/feed", headers=headers)
    assert feed_response.status_code == 200
    assert len(feed_response.json()["posts"]) == 1
    assert feed_response.json()["posts"][0]["caption"] == "hello world"

    delete_response = await client.delete(f"/posts/{post_id}", headers=headers)
    assert delete_response.status_code == 200
    assert delete_response.json()["success"] is True

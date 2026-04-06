import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health(client: AsyncClient):
    resp = await client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["app"] == "runclub"


@pytest.mark.asyncio
async def test_register_requires_valid_email(client: AsyncClient):
    resp = await client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "password": "password123", "display_name": "Test"},
    )
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_register_requires_min_password_length(client: AsyncClient):
    resp = await client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "password": "short", "display_name": "Test"},
    )
    assert resp.status_code == 422

import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.dependencies import get_current_user
from app.fitness_providers.registry import get_provider, list_providers
from app.models.fitness import FitnessActivity, FitnessConnection, FitnessSummary
from app.models.user import User
from app.schemas.fitness import (
    FitnessActivityResponse,
    FitnessConnectionResponse,
    FitnessSummaryResponse,
)
from app.services.auth_service import decrypt_token, encrypt_token
from app.services.fitness_sync_service import sync_user_fitness_data

router = APIRouter(prefix="/fitness", tags=["fitness"])

# In-memory state store for OAuth CSRF (use Redis in production)
_oauth_states: dict[str, dict] = {}


@router.get("/providers")
async def list_available_providers():
    return {"providers": list_providers()}


@router.get("/connect/{provider_name}")
async def start_oauth(
    provider_name: str,
    current_user: User = Depends(get_current_user),
):
    try:
        provider = get_provider(provider_name)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    state = secrets.token_urlsafe(32)
    _oauth_states[state] = {"user_id": str(current_user.id), "provider": provider_name}

    redirect_uri = f"{settings.api_url}/api/fitness/callback/{provider_name}"

    try:
        auth_url = await provider.get_authorization_url(redirect_uri, state)
    except NotImplementedError as e:
        raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail=str(e))

    return RedirectResponse(url=auth_url)


@router.get("/callback/{provider_name}")
async def oauth_callback(
    provider_name: str,
    code: str,
    state: str,
    db: AsyncSession = Depends(get_db),
):
    state_data = _oauth_states.pop(state, None)
    if not state_data or state_data["provider"] != provider_name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid OAuth state")

    user_id = state_data["user_id"]
    provider = get_provider(provider_name)
    redirect_uri = f"{settings.api_url}/api/fitness/callback/{provider_name}"

    token_resp = await provider.exchange_code(code, redirect_uri)

    # Upsert fitness connection with encrypted tokens
    result = await db.execute(
        select(FitnessConnection).where(
            FitnessConnection.user_id == user_id,
            FitnessConnection.provider == provider_name,
        )
    )
    conn = result.scalar_one_or_none()

    if conn:
        conn.access_token_encrypted = encrypt_token(token_resp.access_token)
        conn.refresh_token_encrypted = (
            encrypt_token(token_resp.refresh_token) if token_resp.refresh_token else None
        )
        conn.token_expires_at = token_resp.expires_at
        conn.provider_user_id = token_resp.provider_user_id
        conn.scopes = token_resp.scopes
        conn.is_active = True
    else:
        conn = FitnessConnection(
            user_id=user_id,
            provider=provider_name,
            provider_user_id=token_resp.provider_user_id,
            access_token_encrypted=encrypt_token(token_resp.access_token),
            refresh_token_encrypted=(
                encrypt_token(token_resp.refresh_token) if token_resp.refresh_token else None
            ),
            token_expires_at=token_resp.expires_at,
            scopes=token_resp.scopes,
            is_active=True,
        )
        db.add(conn)

    await db.flush()

    # Trigger initial data sync
    await sync_user_fitness_data(db, user_id, provider_name)

    # Redirect to frontend success page
    return RedirectResponse(url=f"{settings.app_url}/settings?connected={provider_name}")


@router.delete("/disconnect/{provider_name}", status_code=status.HTTP_204_NO_CONTENT)
async def disconnect_provider(
    provider_name: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FitnessConnection).where(
            FitnessConnection.user_id == current_user.id,
            FitnessConnection.provider == provider_name,
        )
    )
    conn = result.scalar_one_or_none()
    if not conn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Connection not found")

    conn.is_active = False
    conn.access_token_encrypted = encrypt_token("revoked")
    conn.refresh_token_encrypted = None
    await db.flush()


@router.get("/connections", response_model=list[FitnessConnectionResponse])
async def get_my_connections(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FitnessConnection).where(
            FitnessConnection.user_id == current_user.id,
            FitnessConnection.is_active.is_(True),
        )
    )
    return result.scalars().all()


@router.get("/activities", response_model=list[FitnessActivityResponse])
async def get_my_activities(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 20,
):
    limit = min(limit, 50)
    result = await db.execute(
        select(FitnessActivity)
        .where(FitnessActivity.user_id == current_user.id)
        .order_by(FitnessActivity.started_at.desc())
        .limit(limit)
    )
    return result.scalars().all()


@router.get("/summary", response_model=FitnessSummaryResponse | None)
async def get_my_fitness_summary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FitnessSummary).where(FitnessSummary.user_id == current_user.id)
    )
    return result.scalar_one_or_none()


@router.post("/sync", status_code=status.HTTP_202_ACCEPTED)
async def force_sync(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FitnessConnection).where(
            FitnessConnection.user_id == current_user.id,
            FitnessConnection.is_active.is_(True),
        )
    )
    connections = result.scalars().all()
    if not connections:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active fitness connections",
        )

    for conn in connections:
        await sync_user_fitness_data(db, str(current_user.id), conn.provider)

    return {"message": "Sync started for all active connections"}

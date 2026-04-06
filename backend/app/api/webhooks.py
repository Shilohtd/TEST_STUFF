from fastapi import APIRouter, HTTPException, Request, status

from app.config import settings

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.get("/strava")
async def strava_webhook_verify(hub_mode: str = "", hub_verify_token: str = "", hub_challenge: str = ""):
    """Strava webhook subscription verification (GET)."""
    if hub_mode == "subscribe" and hub_verify_token == settings.strava_webhook_verify_token:
        return {"hub.challenge": hub_challenge}
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Verification failed")


@router.post("/strava")
async def strava_webhook_event(request: Request):
    """
    Receive Strava webhook events (activity create/update/delete).
    In production, this would enqueue a Celery task to sync the updated activity.
    """
    data = await request.json()
    object_type = data.get("object_type")
    aspect_type = data.get("aspect_type")
    owner_id = data.get("owner_id")

    if object_type == "activity" and aspect_type in ("create", "update"):
        # TODO: Enqueue Celery task to sync this specific activity
        # For now, just acknowledge
        pass

    return {"status": "ok"}

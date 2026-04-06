from datetime import datetime, timezone
from urllib.parse import urlencode

import httpx

from app.config import settings
from app.fitness_providers.base import (
    FitnessProvider,
    NormalizedActivity,
    NormalizedProfile,
    TokenResponse,
)
from app.fitness_providers.registry import register

STRAVA_AUTH_URL = "https://www.strava.com/oauth/authorize"
STRAVA_TOKEN_URL = "https://www.strava.com/oauth/token"
STRAVA_API_BASE = "https://www.strava.com/api/v3"

ACTIVITY_TYPE_MAP = {
    "Run": "running",
    "TrailRun": "running",
    "VirtualRun": "running",
    "Walk": "walking",
    "Hike": "hiking",
    "Ride": "cycling",
    "GravelRide": "cycling",
    "MountainBikeRide": "cycling",
    "VirtualRide": "cycling",
    "EBikeRide": "cycling",
    "Swim": "swimming",
    "WeightTraining": "weights",
    "Crossfit": "crossfit",
    "Yoga": "yoga",
    "Rowing": "rowing",
    "VirtualRow": "rowing",
    "Elliptical": "cardio",
    "StairStepper": "cardio",
    "RockClimbing": "climbing",
    "Snowboard": "winter_sports",
    "AlpineSki": "winter_sports",
    "NordicSki": "winter_sports",
    "IceSkate": "winter_sports",
    "Surfing": "water_sports",
    "Kayaking": "water_sports",
    "Canoeing": "water_sports",
    "StandUpPaddling": "water_sports",
    "Golf": "golf",
    "Soccer": "team_sports",
    "Tennis": "racquet_sports",
    "Pickleball": "racquet_sports",
    "Badminton": "racquet_sports",
    "TableTennis": "racquet_sports",
}


@register("strava")
class StravaProvider(FitnessProvider):
    PROVIDER_NAME = "strava"

    async def get_authorization_url(self, redirect_uri: str, state: str) -> str:
        params = {
            "client_id": settings.strava_client_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "approval_prompt": "auto",
            "scope": "read,activity:read",
            "state": state,
        }
        return f"{STRAVA_AUTH_URL}?{urlencode(params)}"

    async def exchange_code(self, code: str, redirect_uri: str) -> TokenResponse:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                STRAVA_TOKEN_URL,
                data={
                    "client_id": settings.strava_client_id,
                    "client_secret": settings.strava_client_secret,
                    "code": code,
                    "grant_type": "authorization_code",
                },
            )
            resp.raise_for_status()
            data = resp.json()

        return TokenResponse(
            access_token=data["access_token"],
            refresh_token=data.get("refresh_token"),
            expires_at=datetime.fromtimestamp(data["expires_at"], tz=timezone.utc),
            provider_user_id=str(data["athlete"]["id"]),
            scopes=data.get("scope", "").split(",") if data.get("scope") else [],
        )

    async def refresh_access_token(self, refresh_token: str) -> TokenResponse:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                STRAVA_TOKEN_URL,
                data={
                    "client_id": settings.strava_client_id,
                    "client_secret": settings.strava_client_secret,
                    "grant_type": "refresh_token",
                    "refresh_token": refresh_token,
                },
            )
            resp.raise_for_status()
            data = resp.json()

        return TokenResponse(
            access_token=data["access_token"],
            refresh_token=data.get("refresh_token", refresh_token),
            expires_at=datetime.fromtimestamp(data["expires_at"], tz=timezone.utc),
            provider_user_id="",  # Not returned on refresh
        )

    async def get_athlete_profile(self, access_token: str) -> NormalizedProfile:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                f"{STRAVA_API_BASE}/athlete",
                headers={"Authorization": f"Bearer {access_token}"},
            )
            resp.raise_for_status()
            data = resp.json()

        return NormalizedProfile(
            provider_user_id=str(data["id"]),
            display_name=f"{data.get('firstname', '')} {data.get('lastname', '')}".strip(),
            profile_photo_url=data.get("profile"),
            city=data.get("city"),
            stats={
                "follower_count": data.get("follower_count"),
                "friend_count": data.get("friend_count"),
            },
        )

    async def get_activities(
        self,
        access_token: str,
        after: datetime | None = None,
        page: int = 1,
        per_page: int = 30,
    ) -> list[NormalizedActivity]:
        params: dict = {"page": page, "per_page": min(per_page, 200)}
        if after:
            params["after"] = int(after.timestamp())

        async with httpx.AsyncClient() as client:
            resp = await client.get(
                f"{STRAVA_API_BASE}/athlete/activities",
                headers={"Authorization": f"Bearer {access_token}"},
                params=params,
            )
            resp.raise_for_status()
            activities = resp.json()

        return [self._normalize_activity(a) for a in activities]

    def _normalize_activity(self, data: dict) -> NormalizedActivity:
        return NormalizedActivity(
            provider_activity_id=str(data["id"]),
            activity_type=self.normalize_activity_type(data.get("sport_type", data.get("type", ""))),
            name=data.get("name", "Activity"),
            started_at=datetime.fromisoformat(data["start_date"].replace("Z", "+00:00")),
            duration_seconds=data.get("moving_time", 0),
            distance_meters=data.get("distance"),
            calories=data.get("calories") if data.get("calories") else None,
            avg_heart_rate=int(data["average_heartrate"]) if data.get("average_heartrate") else None,
            photo_urls=[],
            raw_data=data,
        )

    def normalize_activity_type(self, provider_type: str) -> str:
        return ACTIVITY_TYPE_MAP.get(provider_type, "other")

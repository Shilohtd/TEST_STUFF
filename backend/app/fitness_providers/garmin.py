from datetime import datetime

from app.fitness_providers.base import (
    FitnessProvider,
    NormalizedActivity,
    NormalizedProfile,
    TokenResponse,
)
from app.fitness_providers.registry import register


@register("garmin")
class GarminProvider(FitnessProvider):
    """Garmin Health API integration (OAuth 1.0a). Stub — requires Garmin developer approval."""

    PROVIDER_NAME = "garmin"

    async def get_authorization_url(self, redirect_uri: str, state: str) -> str:
        raise NotImplementedError("Garmin integration is not yet available. Coming soon!")

    async def exchange_code(self, code: str, redirect_uri: str) -> TokenResponse:
        raise NotImplementedError("Garmin integration is not yet available.")

    async def refresh_access_token(self, refresh_token: str) -> TokenResponse:
        raise NotImplementedError("Garmin integration is not yet available.")

    async def get_athlete_profile(self, access_token: str) -> NormalizedProfile:
        raise NotImplementedError("Garmin integration is not yet available.")

    async def get_activities(
        self, access_token: str, after: datetime | None = None, page: int = 1, per_page: int = 30
    ) -> list[NormalizedActivity]:
        raise NotImplementedError("Garmin integration is not yet available.")

    def normalize_activity_type(self, provider_type: str) -> str:
        raise NotImplementedError("Garmin integration is not yet available.")

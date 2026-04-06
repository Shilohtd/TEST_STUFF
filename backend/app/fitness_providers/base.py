from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class TokenResponse:
    access_token: str
    refresh_token: str | None
    expires_at: datetime | None
    provider_user_id: str
    scopes: list[str] = field(default_factory=list)


@dataclass
class NormalizedActivity:
    provider_activity_id: str
    activity_type: str
    name: str
    started_at: datetime
    duration_seconds: int
    distance_meters: float | None = None
    calories: int | None = None
    avg_heart_rate: int | None = None
    photo_urls: list[str] = field(default_factory=list)
    raw_data: dict = field(default_factory=dict)


@dataclass
class NormalizedProfile:
    provider_user_id: str
    display_name: str
    profile_photo_url: str | None = None
    city: str | None = None
    stats: dict = field(default_factory=dict)


class FitnessProvider(ABC):
    """Abstract interface that all fitness providers must implement."""

    PROVIDER_NAME: str

    @abstractmethod
    async def get_authorization_url(self, redirect_uri: str, state: str) -> str:
        """Return the URL to redirect the user to for OAuth authorization."""
        ...

    @abstractmethod
    async def exchange_code(self, code: str, redirect_uri: str) -> TokenResponse:
        """Exchange an authorization code for access/refresh tokens."""
        ...

    @abstractmethod
    async def refresh_access_token(self, refresh_token: str) -> TokenResponse:
        """Use a refresh token to obtain a new access token."""
        ...

    @abstractmethod
    async def get_athlete_profile(self, access_token: str) -> NormalizedProfile:
        """Fetch the authenticated athlete's profile."""
        ...

    @abstractmethod
    async def get_activities(
        self, access_token: str, after: datetime | None = None, page: int = 1, per_page: int = 30
    ) -> list[NormalizedActivity]:
        """Fetch a page of activities, optionally after a given timestamp."""
        ...

    @abstractmethod
    def normalize_activity_type(self, provider_type: str) -> str:
        """Map a provider-specific activity type to a normalized RunClub type."""
        ...

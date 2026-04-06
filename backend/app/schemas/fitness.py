import uuid
from datetime import datetime

from pydantic import BaseModel


class FitnessConnectionResponse(BaseModel):
    id: uuid.UUID
    provider: str
    provider_user_id: str
    is_active: bool
    last_synced_at: datetime | None

    model_config = {"from_attributes": True}


class FitnessActivityResponse(BaseModel):
    id: uuid.UUID
    provider: str
    activity_type: str
    name: str
    started_at: datetime
    duration_seconds: int
    distance_meters: float | None
    calories: int | None
    avg_heart_rate: int | None
    photo_urls: dict | None

    model_config = {"from_attributes": True}


class FitnessSummaryResponse(BaseModel):
    weekly_activity_count: float
    primary_activities: list[str] | None
    weekly_active_minutes: float
    fitness_score: float
    consistency_score: float
    updated_at: datetime | None

    model_config = {"from_attributes": True}


class StravaOAuthCallback(BaseModel):
    code: str
    state: str

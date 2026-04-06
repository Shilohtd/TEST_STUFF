import uuid
from datetime import date

from pydantic import BaseModel, Field


class ProfileUpdate(BaseModel):
    display_name: str | None = Field(None, min_length=1, max_length=100)
    bio: str | None = Field(None, max_length=500)
    date_of_birth: date | None = None
    gender: str | None = Field(None, max_length=20)
    gender_preference: list[str] | None = None
    city: str | None = Field(None, max_length=100)
    latitude: float | None = Field(None, ge=-90, le=90)
    longitude: float | None = Field(None, ge=-180, le=180)
    max_distance_km: int | None = Field(None, ge=1, le=500)
    age_range_min: int | None = Field(None, ge=18, le=100)
    age_range_max: int | None = Field(None, ge=18, le=100)
    fitness_interests: list[str] | None = None
    fitness_level: str | None = Field(None, pattern="^(beginner|intermediate|advanced|elite)$")
    looking_for: list[str] | None = None


class ProfileResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    display_name: str
    bio: str | None
    date_of_birth: date | None
    gender: str | None
    gender_preference: list[str] | None
    photos: list[dict] | None
    city: str | None
    max_distance_km: int
    age_range_min: int
    age_range_max: int
    fitness_interests: list[str] | None
    fitness_level: str | None
    looking_for: list[str] | None

    model_config = {"from_attributes": True}


class PublicProfileResponse(BaseModel):
    """Profile data visible to other users — no preferences or location details."""
    id: uuid.UUID
    display_name: str
    bio: str | None
    gender: str | None
    photos: list[dict] | None
    city: str | None
    fitness_interests: list[str] | None
    fitness_level: str | None
    age: int | None = None
    compatibility_score: float | None = None
    fitness_badges: list[str] | None = None

    model_config = {"from_attributes": True}

import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class SwipeRequest(BaseModel):
    target_user_id: uuid.UUID
    direction: str = Field(pattern="^(like|pass|superlike)$")


class SwipeResponse(BaseModel):
    matched: bool
    match_id: uuid.UUID | None = None
    compatibility_score: float | None = None


class MatchResponse(BaseModel):
    id: uuid.UUID
    other_user_id: uuid.UUID
    other_user_display_name: str
    other_user_photo: str | None
    compatibility_score: float
    matched_at: datetime
    is_active: bool

    model_config = {"from_attributes": True}

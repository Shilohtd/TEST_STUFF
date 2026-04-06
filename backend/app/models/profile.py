import uuid
from datetime import date, datetime

from geoalchemy2 import Geometry
from sqlalchemy import Date, DateTime, Integer, String, ForeignKey, Text
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    display_name: Mapped[str] = mapped_column(String(100), nullable=False)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True)
    gender: Mapped[str | None] = mapped_column(String(20), nullable=True)
    gender_preference: Mapped[list[str] | None] = mapped_column(ARRAY(String(20)), nullable=True)
    photos: Mapped[dict | None] = mapped_column(JSONB, default=list)
    location: Mapped[str | None] = mapped_column(Geometry("POINT", srid=4326), nullable=True)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    max_distance_km: Mapped[int] = mapped_column(Integer, default=50)
    age_range_min: Mapped[int] = mapped_column(Integer, default=18)
    age_range_max: Mapped[int] = mapped_column(Integer, default=99)
    fitness_interests: Mapped[list[str] | None] = mapped_column(ARRAY(String(50)), nullable=True)
    fitness_level: Mapped[str | None] = mapped_column(String(20), nullable=True)
    looking_for: Mapped[list[str] | None] = mapped_column(ARRAY(String(50)), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="profile")  # noqa: F821

import uuid
from collections import Counter
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.fitness_providers.registry import get_provider
from app.models.fitness import FitnessActivity, FitnessConnection, FitnessSummary
from app.services.auth_service import decrypt_token, encrypt_token


async def _get_valid_access_token(
    db: AsyncSession, connection: FitnessConnection
) -> str:
    """Get a valid access token, refreshing if expired."""
    access_token = decrypt_token(connection.access_token_encrypted)

    if connection.token_expires_at and connection.token_expires_at < datetime.now(timezone.utc):
        if not connection.refresh_token_encrypted:
            raise ValueError("Token expired and no refresh token available")

        provider = get_provider(connection.provider)
        refresh_tok = decrypt_token(connection.refresh_token_encrypted)
        token_resp = await provider.refresh_access_token(refresh_tok)

        connection.access_token_encrypted = encrypt_token(token_resp.access_token)
        if token_resp.refresh_token:
            connection.refresh_token_encrypted = encrypt_token(token_resp.refresh_token)
        connection.token_expires_at = token_resp.expires_at
        await db.flush()

        access_token = token_resp.access_token

    return access_token


async def sync_user_fitness_data(
    db: AsyncSession, user_id: str, provider_name: str
) -> None:
    """Pull recent activities from a provider and update the fitness summary."""
    result = await db.execute(
        select(FitnessConnection).where(
            FitnessConnection.user_id == user_id,
            FitnessConnection.provider == provider_name,
            FitnessConnection.is_active.is_(True),
        )
    )
    connection = result.scalar_one_or_none()
    if not connection:
        return

    provider = get_provider(provider_name)
    access_token = await _get_valid_access_token(db, connection)

    # Fetch activities from the last 4 weeks (or since last sync)
    after = connection.last_synced_at or (datetime.now(timezone.utc) - timedelta(weeks=8))
    activities = await provider.get_activities(access_token, after=after, per_page=100)

    for activity in activities:
        # Upsert activity
        existing = await db.execute(
            select(FitnessActivity).where(
                FitnessActivity.provider == provider_name,
                FitnessActivity.provider_activity_id == activity.provider_activity_id,
            )
        )
        if existing.scalar_one_or_none():
            continue

        db.add(FitnessActivity(
            user_id=user_id,
            provider=provider_name,
            provider_activity_id=activity.provider_activity_id,
            activity_type=activity.activity_type,
            name=activity.name,
            started_at=activity.started_at,
            duration_seconds=activity.duration_seconds,
            distance_meters=activity.distance_meters,
            calories=activity.calories,
            avg_heart_rate=activity.avg_heart_rate,
            photo_urls=activity.photo_urls,
        ))

    connection.last_synced_at = datetime.now(timezone.utc)
    await db.flush()

    # Recompute fitness summary
    await _recompute_fitness_summary(db, user_id)


async def _recompute_fitness_summary(db: AsyncSession, user_id: str) -> None:
    """Recompute aggregated fitness metrics from stored activities."""
    four_weeks_ago = datetime.now(timezone.utc) - timedelta(weeks=4)

    result = await db.execute(
        select(FitnessActivity)
        .where(
            FitnessActivity.user_id == user_id,
            FitnessActivity.started_at >= four_weeks_ago,
        )
        .order_by(FitnessActivity.started_at.desc())
    )
    recent_activities = result.scalars().all()

    if not recent_activities:
        return

    # Compute metrics
    total_count = len(recent_activities)
    weekly_count = total_count / 4.0
    total_minutes = sum(a.duration_seconds for a in recent_activities) / 60.0
    weekly_minutes = total_minutes / 4.0

    # Primary activities (top 3 by frequency)
    type_counter = Counter(a.activity_type for a in recent_activities)
    primary_activities = [t for t, _ in type_counter.most_common(3)]

    # Average heart rate (from activities that have it)
    hr_activities = [a for a in recent_activities if a.avg_heart_rate]
    avg_hr = sum(a.avg_heart_rate for a in hr_activities) / len(hr_activities) if hr_activities else None

    # Preferred workout hour (mode of start hours)
    hours = [a.started_at.hour for a in recent_activities]
    preferred_hour = Counter(hours).most_common(1)[0][0] if hours else None

    # Fitness score (0-100): based on weekly active minutes
    # Rough scale: 0 min=0, 150 min=50, 300+ min=100
    fitness_score = min(100.0, (weekly_minutes / 300.0) * 100.0)

    # Consistency score: how evenly distributed are activities across weeks?
    week_buckets: dict[int, int] = {}
    for a in recent_activities:
        week_num = (datetime.now(timezone.utc) - a.started_at.replace(tzinfo=timezone.utc if a.started_at.tzinfo is None else a.started_at.tzinfo)).days // 7
        week_buckets[week_num] = week_buckets.get(week_num, 0) + 1

    active_weeks = sum(1 for w in range(4) if week_buckets.get(w, 0) > 0)
    consistency_score = (active_weeks / 4.0) * 100.0

    # Upsert summary
    result = await db.execute(
        select(FitnessSummary).where(FitnessSummary.user_id == user_id)
    )
    summary = result.scalar_one_or_none()

    if summary:
        summary.weekly_activity_count = weekly_count
        summary.primary_activities = primary_activities
        summary.weekly_active_minutes = weekly_minutes
        summary.fitness_score = fitness_score
        summary.consistency_score = consistency_score
        summary.preferred_workout_hour = preferred_hour
    else:
        db.add(FitnessSummary(
            user_id=user_id,
            weekly_activity_count=weekly_count,
            primary_activities=primary_activities,
            weekly_active_minutes=weekly_minutes,
            fitness_score=fitness_score,
            consistency_score=consistency_score,
            preferred_workout_hour=preferred_hour,
        ))

    await db.flush()

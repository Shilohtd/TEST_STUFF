import uuid
from datetime import date, datetime, timedelta, timezone

from geoalchemy2.functions import ST_DWithin, ST_Distance, ST_GeogFromWKB
from sqlalchemy import and_, exists, or_, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.fitness import FitnessSummary
from app.models.match import Match, Swipe
from app.models.profile import Profile
from app.models.user import User
from app.services.matching_service import compute_compatibility_score


async def get_discovery_deck(
    db: AsyncSession,
    current_user_id: uuid.UUID,
    limit: int = 20,
) -> list[dict]:
    """
    Generate a ranked deck of candidate profiles for the discover feed.

    1. Pre-filter by preferences (distance, gender, age)
    2. Exclude already-swiped users
    3. Score candidates with matching algorithm
    4. Boost users who already liked current user
    5. Return ranked results
    """
    # Get current user's profile and fitness summary
    result = await db.execute(select(Profile).where(Profile.user_id == current_user_id))
    my_profile = result.scalar_one_or_none()
    if not my_profile or not my_profile.location:
        return []

    result = await db.execute(
        select(FitnessSummary).where(FitnessSummary.user_id == current_user_id)
    )
    my_summary = result.scalar_one_or_none()

    # Build candidate query with pre-filters
    today = date.today()
    max_dist_meters = (my_profile.max_distance_km or 50) * 1000

    # Subquery: users I've already swiped on
    already_swiped = select(Swipe.swiped_id).where(Swipe.swiper_id == current_user_id)

    # Subquery: users who liked me (for boosting)
    liked_me = (
        select(Swipe.swiper_id)
        .where(
            Swipe.swiped_id == current_user_id,
            Swipe.direction.in_(["like", "superlike"]),
        )
    )

    query = (
        select(Profile, User)
        .join(User, Profile.user_id == User.id)
        .where(
            Profile.user_id != current_user_id,
            User.is_active.is_(True),
            Profile.location.isnot(None),
            Profile.date_of_birth.isnot(None),
            # Distance filter
            ST_DWithin(
                ST_GeogFromWKB(Profile.location),
                ST_GeogFromWKB(my_profile.location),
                max_dist_meters,
            ),
            # Not already swiped
            ~Profile.user_id.in_(already_swiped),
        )
    )

    # Gender preference filter (bidirectional)
    if my_profile.gender_preference:
        query = query.where(Profile.gender.in_(my_profile.gender_preference))

    # Age range filter
    if my_profile.age_range_min and my_profile.age_range_max:
        min_dob = today - timedelta(days=my_profile.age_range_max * 365.25)
        max_dob = today - timedelta(days=my_profile.age_range_min * 365.25)
        query = query.where(Profile.date_of_birth.between(min_dob, max_dob))

    # Fetch candidates (fetch more than needed, then score and rank)
    query = query.limit(100)
    result = await db.execute(query)
    candidates = result.all()

    if not candidates:
        return []

    # Fetch who liked me for boosting
    liked_me_result = await db.execute(liked_me)
    liked_me_ids = {row[0] for row in liked_me_result.all()}

    # Score each candidate
    scored_candidates = []
    for profile, user in candidates:
        # Get candidate's fitness summary
        fs_result = await db.execute(
            select(FitnessSummary).where(FitnessSummary.user_id == profile.user_id)
        )
        candidate_summary = fs_result.scalar_one_or_none()

        # Compute distance
        dist_result = await db.execute(
            select(
                ST_Distance(
                    ST_GeogFromWKB(profile.location),
                    ST_GeogFromWKB(my_profile.location),
                )
            )
        )
        distance_m = dist_result.scalar()
        distance_km = (distance_m / 1000.0) if distance_m else None

        # Compute compatibility
        score = compute_compatibility_score(
            my_summary,
            candidate_summary,
            distance_km=distance_km,
            max_distance_km=float(my_profile.max_distance_km or 50),
        )

        # Boosts
        if profile.user_id in liked_me_ids:
            score = min(100.0, score + 10.0)
        if user.last_active_at and (datetime.now(timezone.utc) - user.last_active_at).days < 1:
            score = min(100.0, score + 5.0)
        if candidate_summary:
            score = min(100.0, score + 3.0)

        # Compute age
        age = None
        if profile.date_of_birth:
            age = (
                today.year
                - profile.date_of_birth.year
                - ((today.month, today.day) < (profile.date_of_birth.month, profile.date_of_birth.day))
            )

        # Build fitness badges
        badges = []
        if candidate_summary:
            if candidate_summary.weekly_activity_count >= 5:
                badges.append(f"Works out {int(candidate_summary.weekly_activity_count)}x/week")
            elif candidate_summary.weekly_activity_count >= 3:
                badges.append(f"Active {int(candidate_summary.weekly_activity_count)}x/week")
            if candidate_summary.primary_activities:
                for act in candidate_summary.primary_activities[:2]:
                    badges.append(act.replace("_", " ").title())
            if candidate_summary.consistency_score >= 75:
                badges.append("Consistent")

        scored_candidates.append({
            "id": str(profile.id),
            "user_id": str(profile.user_id),
            "display_name": profile.display_name,
            "bio": profile.bio,
            "gender": profile.gender,
            "photos": profile.photos or [],
            "city": profile.city,
            "fitness_interests": profile.fitness_interests,
            "fitness_level": profile.fitness_level,
            "age": age,
            "compatibility_score": round(score, 1),
            "fitness_badges": badges,
            "distance_km": round(distance_km, 1) if distance_km else None,
        })

    # Sort by score descending
    scored_candidates.sort(key=lambda c: c["compatibility_score"], reverse=True)
    return scored_candidates[:limit]

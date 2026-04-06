from app.models.fitness import FitnessSummary


def compute_compatibility_score(
    summary_a: FitnessSummary | None,
    summary_b: FitnessSummary | None,
    distance_km: float | None = None,
    max_distance_km: float = 50.0,
) -> float:
    """
    Compute compatibility score (0-100) between two users based on fitness data.

    Weights:
    - Activity overlap: 30%
    - Fitness level proximity: 20%
    - Workout frequency match: 15%
    - Consistency match: 10%
    - Schedule overlap: 10%
    - Proximity: 15%
    """
    score = 0.0

    # If neither user has fitness data, return a neutral score
    if not summary_a and not summary_b:
        proximity_score = _proximity_score(distance_km, max_distance_km)
        return 50.0 + (proximity_score * 0.15)

    # Use defaults for missing summaries
    a = summary_a or _empty_summary()
    b = summary_b or _empty_summary()

    # 1. Activity overlap (30%) — Jaccard similarity
    score += _activity_overlap(a, b) * 30.0

    # 2. Fitness level proximity (20%) — closer fitness_score = better
    score += _fitness_proximity(a.fitness_score, b.fitness_score) * 20.0

    # 3. Workout frequency match (15%)
    score += _frequency_match(a.weekly_activity_count, b.weekly_activity_count) * 15.0

    # 4. Consistency match (10%)
    score += _consistency_match(a.consistency_score, b.consistency_score) * 10.0

    # 5. Schedule overlap (10%)
    score += _schedule_overlap(a.preferred_workout_hour, b.preferred_workout_hour) * 10.0

    # 6. Proximity (15%)
    score += _proximity_score(distance_km, max_distance_km) * 15.0

    return round(min(100.0, max(0.0, score)), 1)


def _activity_overlap(a: FitnessSummary, b: FitnessSummary) -> float:
    """Jaccard similarity of primary activity types."""
    set_a = set(a.primary_activities or [])
    set_b = set(b.primary_activities or [])
    if not set_a and not set_b:
        return 0.5  # Neutral if both empty
    if not set_a or not set_b:
        return 0.2  # Low but not zero
    intersection = set_a & set_b
    union = set_a | set_b
    return len(intersection) / len(union)


def _fitness_proximity(score_a: float, score_b: float) -> float:
    """Score based on how close two fitness scores are. ±15 tolerance = full score."""
    diff = abs(score_a - score_b)
    if diff <= 15:
        return 1.0
    elif diff <= 40:
        return 1.0 - ((diff - 15) / 25.0) * 0.7
    else:
        return 0.3  # Floor — very different fitness levels


def _frequency_match(freq_a: float, freq_b: float) -> float:
    """Score based on similar workout frequency."""
    if freq_a == 0 and freq_b == 0:
        return 0.5
    diff = abs(freq_a - freq_b)
    max_freq = max(freq_a, freq_b, 1.0)
    return max(0.0, 1.0 - (diff / max_freq))


def _consistency_match(cons_a: float, cons_b: float) -> float:
    """Score based on similar consistency."""
    diff = abs(cons_a - cons_b)
    return max(0.0, 1.0 - (diff / 100.0))


def _schedule_overlap(hour_a: int | None, hour_b: int | None) -> float:
    """Score based on preferred workout time. Within 2 hours = great."""
    if hour_a is None or hour_b is None:
        return 0.5  # Neutral if unknown
    diff = min(abs(hour_a - hour_b), 24 - abs(hour_a - hour_b))
    if diff <= 2:
        return 1.0
    elif diff <= 4:
        return 0.7
    elif diff <= 6:
        return 0.4
    else:
        return 0.2


def _proximity_score(distance_km: float | None, max_distance_km: float) -> float:
    """Closer = better score."""
    if distance_km is None:
        return 0.5
    if distance_km <= 5:
        return 1.0
    return max(0.0, 1.0 - (distance_km / max_distance_km))


class _EmptySummary:
    weekly_activity_count = 0.0
    primary_activities: list[str] = []
    weekly_active_minutes = 0.0
    fitness_score = 0.0
    consistency_score = 0.0
    preferred_workout_hour = None


def _empty_summary():
    return _EmptySummary()

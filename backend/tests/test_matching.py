from app.services.matching_service import compute_compatibility_score


class FakeSummary:
    def __init__(self, **kwargs):
        self.weekly_activity_count = kwargs.get("weekly_activity_count", 3.0)
        self.primary_activities = kwargs.get("primary_activities", ["running"])
        self.weekly_active_minutes = kwargs.get("weekly_active_minutes", 150.0)
        self.fitness_score = kwargs.get("fitness_score", 50.0)
        self.consistency_score = kwargs.get("consistency_score", 75.0)
        self.preferred_workout_hour = kwargs.get("preferred_workout_hour", 7)


def test_identical_users_high_score():
    a = FakeSummary()
    b = FakeSummary()
    score = compute_compatibility_score(a, b, distance_km=2.0)
    assert score >= 80.0


def test_very_different_users_lower_score():
    a = FakeSummary(
        primary_activities=["running"],
        fitness_score=90.0,
        weekly_activity_count=7.0,
        preferred_workout_hour=5,
    )
    b = FakeSummary(
        primary_activities=["yoga"],
        fitness_score=20.0,
        weekly_activity_count=1.0,
        preferred_workout_hour=20,
    )
    score = compute_compatibility_score(a, b, distance_km=40.0, max_distance_km=50.0)
    assert score < 50.0


def test_no_fitness_data_returns_neutral():
    score = compute_compatibility_score(None, None, distance_km=10.0)
    assert 40.0 <= score <= 60.0


def test_shared_activities_boost_score():
    a = FakeSummary(primary_activities=["running", "cycling"])
    b = FakeSummary(primary_activities=["running", "cycling"])
    score_shared = compute_compatibility_score(a, b, distance_km=5.0)

    c = FakeSummary(primary_activities=["running", "cycling"])
    d = FakeSummary(primary_activities=["yoga", "swimming"])
    score_diff = compute_compatibility_score(c, d, distance_km=5.0)

    assert score_shared > score_diff


def test_closer_distance_higher_score():
    a = FakeSummary()
    b = FakeSummary()
    score_close = compute_compatibility_score(a, b, distance_km=1.0)
    score_far = compute_compatibility_score(a, b, distance_km=45.0, max_distance_km=50.0)
    assert score_close > score_far

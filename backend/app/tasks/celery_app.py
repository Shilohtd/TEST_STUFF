from celery import Celery

from app.config import settings

celery_app = Celery(
    "runclub",
    broker=settings.redis_url,
    backend=settings.redis_url,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    beat_schedule={
        "sync-all-fitness-data": {
            "task": "app.tasks.sync_fitness.sync_all_users",
            "schedule": 6 * 60 * 60,  # Every 6 hours
        },
    },
)

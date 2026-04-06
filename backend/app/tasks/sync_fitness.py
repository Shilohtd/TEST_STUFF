import asyncio

from sqlalchemy import select

from app.database import async_session
from app.models.fitness import FitnessConnection
from app.services.fitness_sync_service import sync_user_fitness_data
from app.tasks.celery_app import celery_app


@celery_app.task
def sync_all_users():
    """Periodic task: sync fitness data for all active connections."""
    asyncio.run(_sync_all())


async def _sync_all():
    async with async_session() as db:
        result = await db.execute(
            select(FitnessConnection).where(FitnessConnection.is_active.is_(True))
        )
        connections = result.scalars().all()

        for conn in connections:
            try:
                await sync_user_fitness_data(db, str(conn.user_id), conn.provider)
                await db.commit()
            except Exception:
                await db.rollback()


@celery_app.task
def sync_single_user(user_id: str, provider: str):
    """On-demand task: sync fitness data for a single user+provider."""
    asyncio.run(_sync_single(user_id, provider))


async def _sync_single(user_id: str, provider: str):
    async with async_session() as db:
        try:
            await sync_user_fitness_data(db, user_id, provider)
            await db.commit()
        except Exception:
            await db.rollback()
            raise

from fastapi import APIRouter

from app.api import auth, discover, fitness, matches, messages, profiles, webhooks

api_router = APIRouter(prefix="/api")
api_router.include_router(auth.router)
api_router.include_router(profiles.router)
api_router.include_router(fitness.router)
api_router.include_router(discover.router)
api_router.include_router(matches.router)
api_router.include_router(messages.router)
api_router.include_router(webhooks.router)

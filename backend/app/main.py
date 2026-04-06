from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.api.router import api_router
from app.realtime.ws_routes import router as ws_router

# Import providers to trigger registration
import app.fitness_providers.strava  # noqa: F401
import app.fitness_providers.garmin  # noqa: F401
import app.fitness_providers.whoop  # noqa: F401
import app.fitness_providers.fitbit  # noqa: F401


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="RunClub API",
    description="Fitness dating app — where passion meets performance.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(api_router)
app.include_router(ws_router)


@app.get("/health")
async def health():
    return {"status": "ok", "app": "runclub"}

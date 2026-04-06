from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://runclub:runclub@localhost:5432/runclub"
    redis_url: str = "redis://localhost:6379/0"

    jwt_secret_key: str = "change-me-to-a-256-bit-random-key"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 30

    encryption_key: str = "change-me"

    strava_client_id: str = ""
    strava_client_secret: str = ""
    strava_webhook_verify_token: str = "change-me"

    garmin_consumer_key: str = ""
    garmin_consumer_secret: str = ""
    whoop_client_id: str = ""
    whoop_client_secret: str = ""
    fitbit_client_id: str = ""
    fitbit_client_secret: str = ""

    app_url: str = "http://localhost:3000"
    api_url: str = "http://localhost:8000"
    cors_origins: list[str] = ["http://localhost:3000"]

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()

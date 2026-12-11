from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "TerraDrishti AI"
    APP_VERSION: str = "1.0.0"

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    FRONTEND_URL: str = "http://localhost:5173"
    STAC_API_URL: str = "https://earth-search.aws.element84.com/v1"
    OPEN_METEO_URL: str = "https://api.open-meteo.com/v1/forecast"

    # Resource & safety bounds for free-tier hosting
    MAX_RADIUS_KM: float = 4.0
    DEFAULT_RADIUS_KM: float = 2.0
    MAX_RASTER_DIM: int = 512
    REQUEST_TIMEOUT_SECONDS: float = 25.0
    MAX_CONCURRENT_ANALYSES: int = 2

    RATE_LIMIT_ANALYZE_PER_MIN: int = 10
    RATE_LIMIT_AI_PER_MIN: int = 15
    RATE_LIMIT_DEFAULT_PER_MIN: int = 60

    ALLOWED_EXTERNAL_HOSTS: tuple[str, ...] = (
        "earth-search.aws.element84.com",
        "sentinel-cogs.s3.us-west-2.amazonaws.com",
        "sentinel-s2-l2a.s3.amazonaws.com",
        "sentinel-s2-l2a.s3.eu-central-1.amazonaws.com",
        "api.open-meteo.com",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routes.api import router as api_router

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "TerraDrishti AI — AI-Powered Earth Intelligence Platform for Agriculture. "
        "Combines real Copernicus Sentinel-2 L2A NDVI analysis, Open-Meteo weather, "
        "and Gemini AI insights with transparent evidence traceability."
    ),
)

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://assign-08-web.vercel.app",
]
if settings.FRONTEND_URL:
    for origin in settings.FRONTEND_URL.split(","):
        cleaned = origin.strip().rstrip("/")
        if cleaned and cleaned not in allowed_origins:
            allowed_origins.append(cleaned)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/")
async def root() -> dict:
    return {
        "name": settings.APP_NAME,
        "tagline": "Earth Intelligence. Smarter Decisions.",
        "docs_url": "/docs",
        "health_url": "/api/health",
    }

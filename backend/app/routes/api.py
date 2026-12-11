from datetime import datetime, timezone
import asyncio
from fastapi import APIRouter, HTTPException, Request

from app.core.config import get_settings
from app.core.rate_limit import analysis_semaphore, enforce_rate_limit
from app.core.security import (
    compute_bounding_box,
    sanitize_error_message,
    validate_coordinates,
)
from app.models.models import (
    AIInsightsRequest,
    AIInsightsResponse,
    AnalysisResponse,
    AnalyzeRequest,
    SourceMetadata,
)
from app.services.ai import generate_terra_insights
from app.services.database import (
    get_analysis_by_id,
    is_database_configured,
    list_recent_analyses,
    save_analysis_record,
    update_analysis_ai_summary,
)
from app.services.satellite import search_and_process_sentinel2
from app.services.weather import fetch_weather

router = APIRouter(prefix="/api", tags=["TerraDrishti API"])


@router.get("/health")
async def health_check() -> dict:
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "integrations": {
            "stac_api": settings.STAC_API_URL,
            "weather_api": "Open-Meteo",
            "database_configured": is_database_configured(),
            "gemini_configured": bool(settings.GEMINI_API_KEY.strip()),
            "gemini_model": settings.GEMINI_MODEL,
        },
    }


@router.get("/weather")
async def get_weather(
    request: Request,
    latitude: float,
    longitude: float,
):
    settings = get_settings()
    await enforce_rate_limit(request, "weather", settings.RATE_LIMIT_DEFAULT_PER_MIN)
    try:
        lat, lon = validate_coordinates(latitude, longitude)
        return await fetch_weather(lat, lon)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Weather provider error: {sanitize_error_message(exc)}",
        )


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_region(request: Request, body: AnalyzeRequest):
    settings = get_settings()
    await enforce_rate_limit(request, "analyze", settings.RATE_LIMIT_ANALYZE_PER_MIN)

    try:
        lat, lon = validate_coordinates(body.latitude, body.longitude)
        bbox, area_sq_km = compute_bounding_box(lat, lon, body.radius_km)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    async with analysis_semaphore:
        try:
            sat_task = asyncio.to_thread(
                search_and_process_sentinel2,
                bbox,
                body.start_date,
                body.end_date,
                body.max_cloud_cover,
            )
            weather_task = fetch_weather(lat, lon)
            sat_result, weather_result = await asyncio.gather(
                sat_task, weather_task, return_exceptions=True
            )
        except Exception as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Analysis failed: {sanitize_error_message(exc)}",
            )

    if isinstance(sat_result, Exception):
        raise HTTPException(
            status_code=502,
            detail=f"Satellite analysis error: {sanitize_error_message(sat_result)}",
        )

    weather_data = None if isinstance(weather_result, Exception) else weather_result
    now_iso = datetime.now(timezone.utc).isoformat()
    stats = sat_result["stats"]
    distribution = sat_result["distribution"]
    loc_name = body.location_name or f"Region ({lat:.4f}, {lon:.4f})"

    source_meta = SourceMetadata(
        satellite_provider="Copernicus Sentinel-2 L2A via Element84 Earth Search STAC",
        collection="sentinel-2-l2a",
        scene_id=sat_result["scene_id"],
        acquisition_date=sat_result["acquisition_date"],
        processing_date=now_iso,
        spatial_resolution_m=10,
        cloud_cover_pct=sat_result["cloud_cover_pct"],
        coordinates={"latitude": lat, "longitude": lon},
        bounding_box=bbox,
        area_sq_km=area_sq_km,
        valid_pixel_coverage_pct=stats["valid_pixel_coverage"],
        ndvi_methodology=(
            "NDVI = (NIR - RED) / (NIR + RED) using Sentinel-2 B08 (NIR) and B04 (Red) "
            "surface reflectance, with Scene Classification Layer (SCL) cloud/shadow/nodata masking."
        ),
        weather_provider="Open-Meteo Forecast API (current & 5-day daily)",
        ai_limitations=(
            "Gemini AI interprets supplied NDVI & weather metrics only; NDVI alone cannot diagnose "
            "crop disease, soil fertility, or yield. Ground verification is recommended."
        ),
        is_cached_fallback=False,
    )

    db_payload = {
        "latitude": lat,
        "longitude": lon,
        "bounding_box": bbox,
        "location_name": loc_name,
        "satellite_scene_id": sat_result["scene_id"],
        "acquisition_date": sat_result["acquisition_date"],
        "mean_ndvi": stats["mean_ndvi"],
        "median_ndvi": stats["median_ndvi"],
        "min_ndvi": stats["min_ndvi"],
        "max_ndvi": stats["max_ndvi"],
        "valid_pixel_coverage": stats["valid_pixel_coverage"],
        "vegetation_distribution": distribution.model_dump(),
        "weather_data": weather_data.model_dump() if weather_data else None,
        "ai_summary": None,
        "source_metadata": source_meta.model_dump(),
    }

    record_id = None
    persistence_status = "not_configured"
    try:
        record_id, persistence_status = save_analysis_record(db_payload)
    except Exception:
        persistence_status = "error"

    return AnalysisResponse(
        id=record_id,
        latitude=lat,
        longitude=lon,
        bounding_box=bbox,
        location_name=loc_name,
        satellite_scene_id=sat_result["scene_id"],
        acquisition_date=sat_result["acquisition_date"],
        mean_ndvi=stats["mean_ndvi"],
        median_ndvi=stats["median_ndvi"],
        min_ndvi=stats["min_ndvi"],
        max_ndvi=stats["max_ndvi"],
        std_ndvi=stats["std_ndvi"],
        valid_pixel_coverage=stats["valid_pixel_coverage"],
        vegetation_distribution=distribution,
        weather_data=weather_data,
        ndvi_overlay_base64=sat_result["ndvi_overlay_base64"],
        ndvi_overlay_bounds=sat_result["ndvi_overlay_bounds"],
        ai_summary=None,
        source_metadata=source_meta,
        created_at=now_iso,
        persistence_status=persistence_status,
    )


@router.post("/ai/insights", response_model=AIInsightsResponse)
async def ai_insights(request: Request, body: AIInsightsRequest):
    settings = get_settings()
    await enforce_rate_limit(request, "ai", settings.RATE_LIMIT_AI_PER_MIN)

    result = await asyncio.to_thread(generate_terra_insights, body)

    if body.analysis_id and result.status == "ok":
        try:
            update_analysis_ai_summary(body.analysis_id, result.model_dump())
        except Exception:
            pass

    return result


@router.get("/history")
async def get_history(request: Request, limit: int = 25):
    settings = get_settings()
    await enforce_rate_limit(request, "history", settings.RATE_LIMIT_DEFAULT_PER_MIN)
    safe_limit = max(1, min(limit, 50))
    try:
        items, configured = list_recent_analyses(limit=safe_limit)
        return {
            "database_configured": configured,
            "shared_public_notice": (
                "Public demonstration mode: saved analyses are shared and visible to all visitors."
            ),
            "items": items,
        }
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Database error: {sanitize_error_message(exc)}",
        )


@router.get("/history/{analysis_id}")
async def get_history_detail(request: Request, analysis_id: str):
    settings = get_settings()
    await enforce_rate_limit(request, "history_detail", settings.RATE_LIMIT_DEFAULT_PER_MIN)
    try:
        record, configured = get_analysis_by_id(analysis_id)
        if not configured:
            raise HTTPException(status_code=503, detail="Database is not configured.")
        if record is None:
            raise HTTPException(status_code=404, detail="Analysis record not found.")
        return record
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Database error: {sanitize_error_message(exc)}",
        )


@router.get("/data-sources")
async def get_data_sources() -> dict:
    return {
        "satellite": {
            "provider": "Element84 Earth Search STAC API",
            "url": "https://earth-search.aws.element84.com/v1",
            "dataset": "Copernicus Sentinel-2 Level-2A (Surface Reflectance COGs)",
            "bands_used": ["B04 (Red, 10m)", "B08 (NIR, 10m)", "SCL (Scene Classification, 20m)"],
            "attribution": "Contains modified Copernicus Sentinel data (ESA)",
        },
        "weather": {
            "provider": "Open-Meteo",
            "url": "https://open-meteo.com/",
            "data": "Current weather conditions & 5-day forecast",
        },
        "ai": {
            "provider": "Google Gemini API (google-genai SDK)",
            "role": "Evidence-grounded agricultural interpretation & Q&A",
        },
        "ndvi_methodology": {
            "formula": "NDVI = (NIR - RED) / (NIR + RED)",
            "categories": [
                {"range": "< 0.0", "label": "Water / Non-vegetated surfaces"},
                {"range": "0.0 - 0.2", "label": "Sparse vegetation or bare soil"},
                {"range": "0.2 - 0.5", "label": "Moderate vegetation"},
                {"range": ">= 0.5", "label": "Dense or vigorous vegetation"},
            ],
            "limitations": "General vegetation density indicator only; does not diagnose crop disease or yield.",
        },
    }

import os
from typing import Any, Optional
from supabase import Client, create_client

from app.core.config import get_settings


def _get_supabase_client() -> Optional[Client]:
    settings = get_settings()
    url = settings.SUPABASE_URL or os.getenv("SUPABASE_URL", "")
    key = settings.SUPABASE_SERVICE_ROLE_KEY or os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    if not url.strip() or not key.strip():
        return None
    return create_client(url.strip(), key.strip())


def is_database_configured() -> bool:
    settings = get_settings()
    url = settings.SUPABASE_URL or os.getenv("SUPABASE_URL", "")
    key = settings.SUPABASE_SERVICE_ROLE_KEY or os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    return bool(url.strip() and key.strip())


def save_analysis_record(payload: dict[str, Any]) -> tuple[Optional[str], str]:
    """
    Insert a completed analysis into Supabase 'analyses' table.
    Returns (record_id, status_string).
    """
    client = _get_supabase_client()
    if client is None:
        return None, "not_configured"

    row = {
        "latitude": payload["latitude"],
        "longitude": payload["longitude"],
        "bounding_box": payload["bounding_box"],
        "location_name": payload["location_name"],
        "satellite_scene_id": payload["satellite_scene_id"],
        "acquisition_date": payload["acquisition_date"],
        "mean_ndvi": payload["mean_ndvi"],
        "median_ndvi": payload["median_ndvi"],
        "min_ndvi": payload["min_ndvi"],
        "max_ndvi": payload["max_ndvi"],
        "valid_pixel_coverage": payload["valid_pixel_coverage"],
        "vegetation_distribution": payload["vegetation_distribution"],
        "weather_data": payload.get("weather_data"),
        "ai_summary": payload.get("ai_summary"),
        "source_metadata": payload["source_metadata"],
    }

    res = client.table("analyses").insert(row).execute()
    if res.data and len(res.data) > 0:
        return str(res.data[0]["id"]), "saved"
    return None, "error"


def update_analysis_ai_summary(record_id: str, ai_summary: dict[str, Any]) -> bool:
    client = _get_supabase_client()
    if client is None or not record_id:
        return False
    res = (
        client.table("analyses")
        .update({"ai_summary": ai_summary})
        .eq("id", record_id)
        .execute()
    )
    return bool(res.data)


def list_recent_analyses(limit: int = 25) -> tuple[list[dict[str, Any]], bool]:
    client = _get_supabase_client()
    if client is None:
        return [], False
    res = (
        client.table("analyses")
        .select(
            "id, location_name, latitude, longitude, satellite_scene_id, "
            "acquisition_date, mean_ndvi, valid_pixel_coverage, created_at"
        )
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )
    return list(res.data or []), True


def get_analysis_by_id(record_id: str) -> tuple[Optional[dict[str, Any]], bool]:
    client = _get_supabase_client()
    if client is None:
        return None, False
    res = (
        client.table("analyses")
        .select("*")
        .eq("id", record_id)
        .limit(1)
        .execute()
    )
    if res.data:
        return res.data[0], True
    return None, True

import math
from app.core.config import get_settings


def validate_coordinates(latitude: float, longitude: float) -> tuple[float, float]:
    """Validate geographic coordinates are finite and within WGS84 bounds."""
    if not (math.isfinite(latitude) and math.isfinite(longitude)):
        raise ValueError("Coordinates must be finite numbers.")
    if not (-90.0 <= latitude <= 90.0):
        raise ValueError("Latitude must be between -90 and 90 degrees.")
    if not (-180.0 <= longitude <= 180.0):
        raise ValueError("Longitude must be between -180 and 180 degrees.")
    return round(latitude, 6), round(longitude, 6)


def compute_bounding_box(
    latitude: float, longitude: float, radius_km: float
) -> tuple[list[float], float]:
    """
    Compute a small WGS84 bounding box [west, south, east, north] around (lat, lon)
    and return (bbox, approximate_area_sq_km).
    """
    settings = get_settings()
    if radius_km <= 0 or radius_km > settings.MAX_RADIUS_KM:
        raise ValueError(
            f"Analysis radius must be between 0.5 km and {settings.MAX_RADIUS_KM} km."
        )

    lat_delta = radius_km / 111.32
    cos_lat = max(math.cos(math.radians(latitude)), 0.1)
    lon_delta = radius_km / (111.32 * cos_lat)

    west = max(-180.0, round(longitude - lon_delta, 6))
    south = max(-90.0, round(latitude - lat_delta, 6))
    east = min(180.0, round(longitude + lon_delta, 6))
    north = min(90.0, round(latitude + lat_delta, 6))

    area_sq_km = round((2.0 * radius_km) * (2.0 * radius_km), 2)
    return [west, south, east, north], area_sq_km


def sanitize_error_message(exc: Exception) -> str:
    """Return a user-safe error string without leaking secrets."""
    msg = str(exc)
    for sensitive in ("key=", "apikey", "Bearer ", "sb_secret", "AIza"):
        if sensitive.lower() in msg.lower():
            return "External service request failed. Please verify backend configuration."
    return msg[:300]

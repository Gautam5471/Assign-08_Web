from datetime import datetime, timezone
import httpx
from app.core.config import get_settings
from app.core.ssrf import validate_external_url
from app.models.models import WeatherCurrent, WeatherData, WeatherForecastDay


WMO_WEATHER_CODES: dict[int, str] = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
}


async def fetch_weather(latitude: float, longitude: float) -> WeatherData:
    """Fetch current weather and 5-day forecast from Open-Meteo."""
    settings = get_settings()
    url = validate_external_url(settings.OPEN_METEO_URL)

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
        "timezone": "auto",
        "forecast_days": 5,
    }

    async with httpx.AsyncClient(timeout=settings.REQUEST_TIMEOUT_SECONDS) as client:
        resp = await client.get(url, params=params)
        resp.raise_for_status()
        data = resp.json()

    cur = data.get("current", {})
    w_code = cur.get("weather_code")
    current = WeatherCurrent(
        time=str(cur.get("time", "")),
        temperature_c=cur.get("temperature_2m"),
        relative_humidity_pct=cur.get("relative_humidity_2m"),
        precipitation_mm=cur.get("precipitation"),
        wind_speed_kmh=cur.get("wind_speed_10m"),
        weather_code=w_code,
        weather_condition=WMO_WEATHER_CODES.get(w_code, "Unknown") if w_code is not None else "Unknown",
    )

    daily = data.get("daily", {})
    dates = daily.get("time", []) or []
    t_max = daily.get("temperature_2m_max", []) or []
    t_min = daily.get("temperature_2m_min", []) or []
    precip = daily.get("precipitation_sum", []) or []
    codes = daily.get("weather_code", []) or []

    forecast: list[WeatherForecastDay] = []
    for idx, d in enumerate(dates[:5]):
        dc = codes[idx] if idx < len(codes) else None
        forecast.append(
            WeatherForecastDay(
                date=d,
                temp_max_c=t_max[idx] if idx < len(t_max) else None,
                temp_min_c=t_min[idx] if idx < len(t_min) else None,
                precipitation_sum_mm=precip[idx] if idx < len(precip) else None,
                weather_condition=WMO_WEATHER_CODES.get(dc, "Unknown") if dc is not None else "Unknown",
            )
        )

    return WeatherData(
        provider="Open-Meteo",
        latitude=float(data.get("latitude", latitude)),
        longitude=float(data.get("longitude", longitude)),
        timezone=str(data.get("timezone", "UTC")),
        retrieved_at=datetime.now(timezone.utc).isoformat(),
        current=current,
        daily_forecast=forecast,
    )

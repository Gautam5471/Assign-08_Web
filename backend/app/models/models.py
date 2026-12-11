from typing import Any, Optional
from pydantic import BaseModel, Field, field_validator


class AnalyzeRequest(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    location_name: Optional[str] = Field(default=None, max_length=120)
    radius_km: float = Field(default=2.0, ge=0.5, le=4.0)
    start_date: Optional[str] = Field(default=None, description="YYYY-MM-DD")
    end_date: Optional[str] = Field(default=None, description="YYYY-MM-DD")
    max_cloud_cover: float = Field(default=25.0, ge=0.0, le=80.0)

    @field_validator("location_name")
    @classmethod
    def clean_location_name(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned[:120] if cleaned else None


class VegetationDistribution(BaseModel):
    water_non_veg_pct: float
    sparse_veg_pct: float
    moderate_veg_pct: float
    dense_veg_pct: float
    water_non_veg_pixels: int
    sparse_veg_pixels: int
    moderate_veg_pixels: int
    dense_veg_pixels: int
    total_valid_pixels: int


class WeatherCurrent(BaseModel):
    time: str
    temperature_c: Optional[float] = None
    relative_humidity_pct: Optional[float] = None
    precipitation_mm: Optional[float] = None
    wind_speed_kmh: Optional[float] = None
    weather_code: Optional[int] = None
    weather_condition: str = "Unknown"


class WeatherForecastDay(BaseModel):
    date: str
    temp_max_c: Optional[float] = None
    temp_min_c: Optional[float] = None
    precipitation_sum_mm: Optional[float] = None
    weather_condition: str = "Unknown"


class WeatherData(BaseModel):
    provider: str = "Open-Meteo"
    latitude: float
    longitude: float
    timezone: str = "UTC"
    retrieved_at: str
    current: WeatherCurrent
    daily_forecast: list[WeatherForecastDay] = Field(default_factory=list)


class SourceMetadata(BaseModel):
    satellite_provider: str
    collection: str
    scene_id: str
    acquisition_date: str
    processing_date: str
    spatial_resolution_m: int = 10
    cloud_cover_pct: Optional[float] = None
    coordinates: dict[str, float]
    bounding_box: list[float]
    area_sq_km: float
    valid_pixel_coverage_pct: float
    ndvi_methodology: str
    weather_provider: str
    ai_limitations: str
    is_cached_fallback: bool = False


class AIInsightsStructured(BaseModel):
    vegetation_summary: str
    environmental_concerns: str
    weather_observations: str
    monitoring_recommendations: str
    data_limitations: str
    answer: Optional[str] = None


class AIInsightsResponse(BaseModel):
    status: str = Field(..., description="'ok' or 'unavailable'")
    model: Optional[str] = None
    language: str = "en"
    insights: Optional[AIInsightsStructured] = None
    deterministic_summary: str
    disclaimer: str
    error: Optional[str] = None


class AIInsightsRequest(BaseModel):
    analysis_id: Optional[str] = None
    location_name: Optional[str] = None
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    mean_ndvi: float
    median_ndvi: float
    min_ndvi: float
    max_ndvi: float
    std_ndvi: float
    valid_pixel_coverage: float
    acquisition_date: str
    vegetation_distribution: VegetationDistribution
    weather_data: Optional[WeatherData] = None
    question: Optional[str] = Field(default=None, max_length=400)
    language: str = Field(default="en", pattern="^(en|hi)$")


class AnalysisResponse(BaseModel):
    id: Optional[str] = None
    latitude: float
    longitude: float
    bounding_box: list[float]
    location_name: str
    satellite_scene_id: str
    acquisition_date: str
    mean_ndvi: float
    median_ndvi: float
    min_ndvi: float
    max_ndvi: float
    std_ndvi: float
    valid_pixel_coverage: float
    vegetation_distribution: VegetationDistribution
    weather_data: Optional[WeatherData] = None
    ndvi_overlay_base64: Optional[str] = None
    ndvi_overlay_bounds: Optional[list[list[float]]] = None
    ai_summary: Optional[dict[str, Any]] = None
    source_metadata: SourceMetadata
    created_at: str
    persistence_status: str = "not_configured"


class HistoryListItem(BaseModel):
    id: str
    location_name: str
    latitude: float
    longitude: float
    satellite_scene_id: str
    acquisition_date: str
    mean_ndvi: float
    valid_pixel_coverage: float
    created_at: str

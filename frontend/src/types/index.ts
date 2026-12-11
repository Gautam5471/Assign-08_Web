export interface VegetationDistribution {
  water_non_veg_pct: number;
  sparse_veg_pct: number;
  moderate_veg_pct: number;
  dense_veg_pct: number;
  water_non_veg_pixels: number;
  sparse_veg_pixels: number;
  moderate_veg_pixels: number;
  dense_veg_pixels: number;
  total_valid_pixels: number;
}

export interface WeatherCurrent {
  time: string;
  temperature_c: number | null;
  relative_humidity_pct: number | null;
  precipitation_mm: number | null;
  wind_speed_kmh: number | null;
  weather_code: number | null;
  weather_condition: string;
}

export interface WeatherForecastDay {
  date: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  precipitation_sum_mm: number | null;
  weather_condition: string;
}

export interface WeatherData {
  provider: string;
  latitude: number;
  longitude: number;
  timezone: string;
  retrieved_at: string;
  current: WeatherCurrent;
  daily_forecast: WeatherForecastDay[];
}

export interface SourceMetadata {
  satellite_provider: string;
  collection: string;
  scene_id: string;
  acquisition_date: string;
  processing_date: string;
  spatial_resolution_m: number;
  cloud_cover_pct: number | null;
  coordinates: { latitude: number; longitude: number };
  bounding_box: number[];
  area_sq_km: number;
  valid_pixel_coverage_pct: number;
  ndvi_methodology: string;
  weather_provider: string;
  ai_limitations: string;
  is_cached_fallback: boolean;
}

export interface AIInsightsStructured {
  vegetation_summary: string;
  environmental_concerns: string;
  weather_observations: string;
  monitoring_recommendations: string;
  data_limitations: string;
  answer: string | null;
}

export interface AIInsightsResponse {
  status: 'ok' | 'unavailable';
  model: string | null;
  language: 'en' | 'hi';
  insights: AIInsightsStructured | null;
  deterministic_summary: string;
  disclaimer: string;
  error: string | null;
}

export interface AnalysisResponse {
  id: string | null;
  latitude: number;
  longitude: number;
  bounding_box: number[];
  location_name: string;
  satellite_scene_id: string;
  acquisition_date: string;
  mean_ndvi: number;
  median_ndvi: number;
  min_ndvi: number;
  max_ndvi: number;
  std_ndvi: number;
  valid_pixel_coverage: number;
  vegetation_distribution: VegetationDistribution;
  weather_data: WeatherData | null;
  ndvi_overlay_base64: string | null;
  ndvi_overlay_bounds: number[][] | null;
  ai_summary: AIInsightsResponse | null;
  source_metadata: SourceMetadata;
  created_at: string;
  persistence_status: string;
}

export interface HistoryListItem {
  id: string;
  location_name: string;
  latitude: number;
  longitude: number;
  satellite_scene_id: string;
  acquisition_date: string;
  mean_ndvi: number;
  valid_pixel_coverage: number;
  created_at: string;
}

export interface DemoPreset {
  label: string;
  state: string;
  latitude: number;
  longitude: number;
}

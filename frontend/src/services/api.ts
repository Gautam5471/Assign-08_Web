import type {
  AIInsightsResponse,
  AnalysisResponse,
  HistoryListItem,
  VegetationDistribution,
  WeatherData,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  let resp: Response;
  try {
    resp = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    throw new Error(
      `${msg} (Backend URL: ${API_BASE}). If running on Vercel, set VITE_API_BASE_URL for Production and Redeploy.`
    );
  }

  if (!resp.ok) {
    let detail = `Request failed (${resp.status})`;
    try {
      const errBody = await resp.json();
      if (errBody?.detail) detail = String(errBody.detail);
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }
  return resp.json() as Promise<T>;
}

export async function checkHealth() {
  return requestJson<{ status: string; integrations: Record<string, unknown> }>('/api/health');
}

export async function analyzeRegion(params: {
  latitude: number;
  longitude: number;
  location_name?: string;
  radius_km?: number;
  max_cloud_cover?: number;
}): Promise<AnalysisResponse> {
  return requestJson<AnalysisResponse>('/api/analyze', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function fetchTerraInsights(params: {
  analysis_id?: string | null;
  location_name?: string;
  latitude: number;
  longitude: number;
  mean_ndvi: number;
  median_ndvi: number;
  min_ndvi: number;
  max_ndvi: number;
  std_ndvi: number;
  valid_pixel_coverage: number;
  acquisition_date: string;
  vegetation_distribution: VegetationDistribution;
  weather_data: WeatherData | null;
  question?: string;
  language?: 'en' | 'hi';
}): Promise<AIInsightsResponse> {
  return requestJson<AIInsightsResponse>('/api/ai/insights', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function fetchHistory(limit = 25): Promise<{
  database_configured: boolean;
  shared_public_notice: string;
  items: HistoryListItem[];
}> {
  return requestJson(`/api/history?limit=${limit}`);
}

export async function fetchHistoryDetail(id: string): Promise<Record<string, unknown>> {
  return requestJson(`/api/history/${encodeURIComponent(id)}`);
}

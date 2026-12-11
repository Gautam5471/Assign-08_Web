import React, { useState } from 'react';
import { AlertCircle, Compass, Loader2 } from 'lucide-react';
import { DEMO_PRESETS, MapPanel } from '../components/MapPanel';
import { NdviMetrics } from '../components/NdviMetrics';
import { WeatherPanel } from '../components/WeatherPanel';
import { TerraAssistant } from '../components/TerraAssistant';
import { EvidenceTraceabilityPanel } from '../components/EvidenceTraceabilityPanel';
import { analyzeRegion, fetchTerraInsights } from '../services/api';
import type { AIInsightsResponse, AnalysisResponse } from '../types';

export const DashboardPage: React.FC = () => {
  const [selectedLat, setSelectedLat] = useState<number>(DEMO_PRESETS[0].latitude);
  const [selectedLon, setSelectedLon] = useState<number>(DEMO_PRESETS[0].longitude);
  const [locationName, setLocationName] = useState<string>(DEMO_PRESETS[0].label);
  const [radiusKm] = useState<number>(2.0);
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.75);

  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [progressMsg, setProgressMsg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [aiResponse, setAiResponse] = useState<AIInsightsResponse | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');

  const handleSelectCoordinates = (lat: number, lon: number, name?: string) => {
    setSelectedLat(lat);
    setSelectedLon(lon);
    setLocationName(name || `Selected Region (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
    setError(null);
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setAiResponse(null);
    setProgressMsg('Searching Sentinel-2 L2A scenes and fetching Open-Meteo weather...');

    try {
      const result = await analyzeRegion({
        latitude: selectedLat,
        longitude: selectedLon,
        location_name: locationName,
        radius_km: radiusKm,
      });
      setAnalysis(result);
      setProgressMsg('');

      // Automatically trigger Terra Assistant insights once analysis completes
      setAiLoading(true);
      try {
        const ai = await fetchTerraInsights({
          analysis_id: result.id,
          location_name: result.location_name,
          latitude: result.latitude,
          longitude: result.longitude,
          mean_ndvi: result.mean_ndvi,
          median_ndvi: result.median_ndvi,
          min_ndvi: result.min_ndvi,
          max_ndvi: result.max_ndvi,
          std_ndvi: result.std_ndvi,
          valid_pixel_coverage: result.valid_pixel_coverage,
          acquisition_date: result.acquisition_date,
          vegetation_distribution: result.vegetation_distribution,
          weather_data: result.weather_data,
          language,
        });
        setAiResponse(ai);
      } catch {
        // AI panel handles unavailable gracefully
      } finally {
        setAiLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze region.');
      setProgressMsg('');
    } finally {
      setLoading(false);
    }
  };

  const handleAskAI = async (question?: string) => {
    if (!analysis) return;
    setAiLoading(true);
    try {
      const ai = await fetchTerraInsights({
        analysis_id: analysis.id,
        location_name: analysis.location_name,
        latitude: analysis.latitude,
        longitude: analysis.longitude,
        mean_ndvi: analysis.mean_ndvi,
        median_ndvi: analysis.median_ndvi,
        min_ndvi: analysis.min_ndvi,
        max_ndvi: analysis.max_ndvi,
        std_ndvi: analysis.std_ndvi,
        valid_pixel_coverage: analysis.valid_pixel_coverage,
        acquisition_date: analysis.acquisition_date,
        vegetation_distribution: analysis.vegetation_distribution,
        weather_data: analysis.weather_data,
        question,
        language,
      });
      setAiResponse(ai);
    } catch (err) {
      setAiResponse({
        status: 'unavailable',
        model: null,
        language,
        insights: null,
        deterministic_summary: 'Unable to reach AI endpoint.',
        disclaimer: '',
        error: err instanceof Error ? err.message : 'AI request failed',
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <MapPanel
        selectedLat={selectedLat}
        selectedLon={selectedLon}
        locationName={locationName}
        radiusKm={radiusKm}
        overlayOpacity={overlayOpacity}
        onOpacityChange={setOverlayOpacity}
        onSelectCoordinates={handleSelectCoordinates}
        onAnalyze={handleAnalyze}
        loading={loading}
        analysis={analysis}
      />

      {loading && (
        <div className="bg-[#111827] border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3 text-sm text-[#F8FAFC]">
          <Loader2 className="w-5 h-5 animate-spin text-[#10B981] shrink-0" />
          <span>{progressMsg}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3 text-sm text-red-200">
          <AlertCircle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Analysis Error</div>
            <div className="text-xs text-red-200/80 mt-0.5">{error}</div>
          </div>
        </div>
      )}

      {!analysis && !loading && !error && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 text-center space-y-2">
          <Compass className="w-8 h-8 text-[#10B981] mx-auto" />
          <h3 className="text-base font-semibold text-[#F8FAFC]">
            Ready for Real Satellite Analysis
          </h3>
          <p className="text-sm text-[#94A3B8] max-w-xl mx-auto">
            Select a preset agricultural region above or click anywhere on the map, then click{' '}
            <strong className="text-[#F8FAFC]">Analyze Region</strong> to retrieve genuine
            Sentinel-2 L2A bands, compute NDVI, fetch Open-Meteo weather, and generate Terra
            Assistant insights.
          </p>
        </div>
      )}

      {analysis && (
        <div className="space-y-6">
          <NdviMetrics analysis={analysis} />
          <WeatherPanel
            weather={analysis.weather_data}
            satelliteAcquisitionDate={analysis.acquisition_date}
          />
          <TerraAssistant
            aiResponse={aiResponse}
            loading={aiLoading}
            language={language}
            onLanguageChange={setLanguage}
            onAsk={handleAskAI}
          />
          <EvidenceTraceabilityPanel metadata={analysis.source_metadata} />
        </div>
      )}
    </div>
  );
};

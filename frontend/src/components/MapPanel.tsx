import React, { useEffect } from 'react';
import {
  ImageOverlay,
  MapContainer,
  Marker,
  Rectangle,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import { Layers, Loader2, MapPin, Play } from 'lucide-react';
import type { AnalysisResponse, DemoPreset } from '../types';

// Fix default marker icon in Vite/React-Leaflet
const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export const DEMO_PRESETS: DemoPreset[] = [
  { label: 'Punjab (Ludhiana)', state: 'Punjab', latitude: 30.892, longitude: 75.815 },
  { label: 'Haryana (Karnal)', state: 'Haryana', latitude: 29.6857, longitude: 76.9905 },
  { label: 'Uttar Pradesh (Meerut)', state: 'UP', latitude: 29.172, longitude: 77.71 },
];

interface MapPanelProps {
  selectedLat: number;
  selectedLon: number;
  locationName: string;
  radiusKm: number;
  overlayOpacity: number;
  onOpacityChange: (val: number) => void;
  onSelectCoordinates: (lat: number, lon: number, name?: string) => void;
  onAnalyze: () => void;
  loading: boolean;
  analysis: AnalysisResponse | null;
}

function MapClickHandler({
  onSelect,
}: {
  onSelect: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click(e) {
      onSelect(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
    },
  });
  return null;
}

function MapFlyTo({ lat, lon, zoom }: { lat: number; lon: number; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], zoom, { animate: true });
  }, [lat, lon, zoom, map]);
  return null;
}

function getPreviewBounds(lat: number, lon: number, radiusKm: number): [[number, number], [number, number]] {
  const latDelta = radiusKm / 111.32;
  const cosLat = Math.max(Math.cos((lat * Math.PI) / 180), 0.1);
  const lonDelta = radiusKm / (111.32 * cosLat);
  return [
    [lat - latDelta, lon - lonDelta],
    [lat + latDelta, lon + lonDelta],
  ];
}

export const MapPanel: React.FC<MapPanelProps> = ({
  selectedLat,
  selectedLon,
  locationName,
  radiusKm,
  overlayOpacity,
  onOpacityChange,
  onSelectCoordinates,
  onAnalyze,
  loading,
  analysis,
}) => {
  const regionBounds = getPreviewBounds(selectedLat, selectedLon, radiusKm);
  const approxArea = (2 * radiusKm * (2 * radiusKm)).toFixed(1);
  const hasSelectionMoved =
    analysis &&
    Math.abs(analysis.latitude - selectedLat) < 0.001 &&
    Math.abs(analysis.longitude - selectedLon) < 0.001;

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
      {/* Top Controls Bar */}
      <div className="p-4 border-b border-slate-800 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#10B981]" />
              Interactive Satellite Region Selector
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Click anywhere on the map or choose a verified agricultural preset in India.
            </p>
          </div>
          <button
            onClick={onAnalyze}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Sentinel-2...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Analyze Region
              </>
            )}
          </button>
        </div>

        {/* Presets & Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#94A3B8]">Demo Regions:</span>
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onSelectCoordinates(preset.latitude, preset.longitude, preset.label)
                }
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  locationName === preset.label
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-[#10B981]'
                    : 'bg-slate-800/80 border-slate-700 text-[#94A3B8] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
            <span>
              Coords:{' '}
              <strong className="text-[#F8FAFC]">
                {selectedLat.toFixed(4)}, {selectedLon.toFixed(4)}
              </strong>
            </span>
            <span>
              Area: <strong className="text-[#F8FAFC]">~{approxArea} km²</strong>
            </span>
            {analysis && (
              <span>
                Scene Date:{' '}
                <strong className="text-[#38BDF8]">
                  {analysis.acquisition_date.slice(0, 10)}
                </strong>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Leaflet Map */}
      <div className="relative h-[420px] w-full">
        <MapContainer
          center={[selectedLat, selectedLon]}
          zoom={analysis ? 12 : 5}
          className="h-full w-full z-10"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Imagery: ESA Copernicus Sentinel-2'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onSelect={(lat, lon) => onSelectCoordinates(lat, lon)} />
          <MapFlyTo lat={selectedLat} lon={selectedLon} zoom={12} />

          <Marker position={[selectedLat, selectedLon]} icon={markerIcon} />
          <Rectangle
            bounds={regionBounds}
            pathOptions={{
              color: '#10B981',
              weight: 2,
              fillOpacity: 0.06,
            }}
          />

          {hasSelectionMoved &&
            analysis?.ndvi_overlay_base64 &&
            analysis?.ndvi_overlay_bounds && (
              <ImageOverlay
                url={analysis.ndvi_overlay_base64}
                bounds={analysis.ndvi_overlay_bounds as [[number, number], [number, number]]}
                opacity={overlayOpacity}
              />
            )}
        </MapContainer>
      </div>

      {/* Legend & Opacity Control */}
      <div className="p-3.5 bg-[#0F172A] border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[#94A3B8] font-medium">NDVI Legend:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#38BDF8]" />
            Water / Non-veg (&lt;0)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#F59E0B]" />
            Sparse / Bare (0–0.2)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#84CC16]" />
            Moderate (0.2–0.5)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#10B981]" />
            Dense (&ge;0.5)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-[#94A3B8]" />
          <span className="text-[#94A3B8]">Overlay Opacity:</span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={overlayOpacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="w-24 accent-[#10B981]"
            aria-label="NDVI overlay opacity"
          />
          <span className="w-8 text-right text-[#F8FAFC]">
            {Math.round(overlayOpacity * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
};

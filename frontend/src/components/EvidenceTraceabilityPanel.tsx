import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { SourceMetadata } from '../types';

interface EvidenceTraceabilityPanelProps {
  metadata: SourceMetadata;
}

export const EvidenceTraceabilityPanel: React.FC<EvidenceTraceabilityPanelProps> = ({
  metadata,
}) => {
  const rows = [
    { label: 'Satellite Provider', value: metadata.satellite_provider },
    { label: 'Satellite Scene ID', value: metadata.scene_id },
    { label: 'Acquisition Date', value: metadata.acquisition_date },
    { label: 'Processing Date', value: metadata.processing_date },
    { label: 'Spatial Resolution', value: `${metadata.spatial_resolution_m} m` },
    {
      label: 'Coordinates & Area',
      value: `${metadata.coordinates.latitude.toFixed(4)}, ${metadata.coordinates.longitude.toFixed(4)} (~${metadata.area_sq_km} km²)`,
    },
    {
      label: 'Valid Pixel Coverage',
      value: `${metadata.valid_pixel_coverage_pct.toFixed(2)}% (Scene cloud: ${metadata.cloud_cover_pct ?? 0}%)`,
    },
    { label: 'NDVI Methodology', value: metadata.ndvi_methodology },
    { label: 'Weather Provider', value: metadata.weather_provider },
    { label: 'AI Interpretation Limitations', value: metadata.ai_limitations },
  ];

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#10B981]" />
          Evidence Traceability Panel
        </h3>
        <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-[#10B981] border border-emerald-500/30">
          Verified Observation
        </span>
      </div>

      <div className="divide-y divide-slate-800/80 text-xs">
        {rows.map((row) => (
          <div
            key={row.label}
            className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4"
          >
            <span className="text-[#94A3B8] shrink-0">{row.label}</span>
            <span className="text-[#F8FAFC] sm:text-right break-all">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

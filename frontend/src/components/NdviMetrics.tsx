import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, CheckCircle2, Maximize2, TrendingUp } from 'lucide-react';
import type { AnalysisResponse } from '../types';

interface NdviMetricsProps {
  analysis: AnalysisResponse;
}

export const NdviMetrics: React.FC<NdviMetricsProps> = ({ analysis }) => {
  const dist = analysis.vegetation_distribution;
  const chartData = [
    { name: 'Water / Non-veg', pct: dist.water_non_veg_pct, color: '#38BDF8' },
    { name: 'Sparse / Bare', pct: dist.sparse_veg_pct, color: '#F59E0B' },
    { name: 'Moderate Veg', pct: dist.moderate_veg_pct, color: '#84CC16' },
    { name: 'Dense Veg', pct: dist.dense_veg_pct, color: '#10B981' },
  ];

  return (
    <div className="space-y-4">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Mean NDVI</span>
            <TrendingUp className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="text-2xl font-bold text-[#F8FAFC] mt-1">
            {analysis.mean_ndvi.toFixed(3)}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Std Dev: {analysis.std_ndvi.toFixed(3)}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Median NDVI</span>
            <Activity className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div className="text-2xl font-bold text-[#F8FAFC] mt-1">
            {analysis.median_ndvi.toFixed(3)}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Central tendency
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Min / Max NDVI</span>
            <Maximize2 className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="text-lg font-bold text-[#F8FAFC] mt-1.5">
            {analysis.min_ndvi.toFixed(2)} / {analysis.max_ndvi.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Observed range
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Valid Pixel Coverage</span>
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="text-2xl font-bold text-[#10B981] mt-1">
            {analysis.valid_pixel_coverage.toFixed(1)}%
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            {dist.total_valid_pixels.toLocaleString()} cloud-free pixels
          </div>
        </div>
      </div>

      {/* Vegetation Distribution Chart */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Vegetation Index Distribution
            </h3>
            <p className="text-xs text-[#94A3B8]">
              General vegetation density indicators (not a crop disease diagnosis)
            </p>
          </div>
          <span className="text-xs text-[#94A3B8]">
            Acquisition: <strong className="text-[#F8FAFC]">{analysis.acquisition_date.slice(0, 10)}</strong>
          </span>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12 }} />
              <YAxis unit="%" tick={{ fill: '#94A3B8', fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  color: '#F8FAFC',
                }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, 'Coverage']}
              />
              <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

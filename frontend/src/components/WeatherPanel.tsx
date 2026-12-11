import React from 'react';
import { CloudRain, Droplets, Thermometer, Wind } from 'lucide-react';
import type { WeatherData } from '../types';

interface WeatherPanelProps {
  weather: WeatherData | null;
  satelliteAcquisitionDate: string;
}

export const WeatherPanel: React.FC<WeatherPanelProps> = ({
  weather,
  satelliteAcquisitionDate,
}) => {
  if (!weather) {
    return (
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 text-sm text-[#94A3B8]">
        Weather data is currently unavailable for this location.
      </div>
    );
  }

  const cur = weather.current;

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#F8FAFC]">
            Current Weather & 5-Day Forecast (Open-Meteo)
          </h3>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Weather observation ({cur.time}, {weather.timezone}) is current and separate from
            the historical satellite scene ({satelliteAcquisitionDate.slice(0, 10)}).
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-[#38BDF8] text-xs font-medium">
          {cur.weather_condition}
        </span>
      </div>

      {/* Current Weather Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Thermometer className="w-3.5 h-3.5 text-[#F59E0B]" />
            Temperature
          </div>
          <div className="text-lg font-semibold mt-1">
            {cur.temperature_c !== null ? `${cur.temperature_c} °C` : 'N/A'}
          </div>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Droplets className="w-3.5 h-3.5 text-[#38BDF8]" />
            Humidity
          </div>
          <div className="text-lg font-semibold mt-1">
            {cur.relative_humidity_pct !== null ? `${cur.relative_humidity_pct}%` : 'N/A'}
          </div>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <CloudRain className="w-3.5 h-3.5 text-[#38BDF8]" />
            Precipitation
          </div>
          <div className="text-lg font-semibold mt-1">
            {cur.precipitation_mm !== null ? `${cur.precipitation_mm} mm` : 'N/A'}
          </div>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Wind className="w-3.5 h-3.5 text-[#10B981]" />
            Wind Speed
          </div>
          <div className="text-lg font-semibold mt-1">
            {cur.wind_speed_kmh !== null ? `${cur.wind_speed_kmh} km/h` : 'N/A'}
          </div>
        </div>
      </div>

      {/* 5-Day Forecast */}
      {weather.daily_forecast.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {weather.daily_forecast.map((day) => (
            <div
              key={day.date}
              className="bg-[#0F172A] border border-slate-800/80 rounded-lg p-2.5 text-xs"
            >
              <div className="font-medium text-[#F8FAFC]">{day.date}</div>
              <div className="text-[#94A3B8] truncate mt-0.5">{day.weather_condition}</div>
              <div className="mt-1.5 text-[#F8FAFC]">
                {day.temp_min_c ?? '-'}° / {day.temp_max_c ?? '-'}°C
              </div>
              <div className="text-[#38BDF8]">
                Rain: {day.precipitation_sum_mm ?? 0} mm
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

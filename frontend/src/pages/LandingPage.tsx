import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CloudSun,
  Github,
  Layers,
  MapPin,
  Satellite,
  ShieldCheck,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const features = [
    {
      icon: Satellite,
      title: 'Real Sentinel-2 L2A Observations',
      desc: 'Queries Element84 Earth Search STAC API and reads windowed B04 (Red), B08 (NIR), and SCL cloud masks without downloading entire scenes.',
    },
    {
      icon: Layers,
      title: 'True Spectral NDVI & Overlay',
      desc: 'Calculates pixel-level NDVI = (NIR - RED) / (NIR + RED) with cloud/shadow masking and renders a georeferenced overlay on Leaflet.',
    },
    {
      icon: CloudSun,
      title: 'Live Open-Meteo Weather',
      desc: 'Pairs historical satellite observations with current weather and a 5-day forecast while keeping timestamps clearly separated.',
    },
    {
      icon: Bot,
      title: 'Terra Assistant (Gemini AI)',
      desc: 'Translates measured NDVI statistics and weather into plain-language agricultural guidance in English and Hindi.',
    },
    {
      icon: ShieldCheck,
      title: 'Evidence Traceability Panel',
      desc: 'Every analysis exposes scene ID, acquisition date, valid pixel coverage, methodology, and scientific limitations.',
    },
    {
      icon: MapPin,
      title: 'Persistent Analysis History',
      desc: 'Saves completed regional analyses to Supabase PostgreSQL so users can revisit past observations.',
    },
  ];

  return (
    <div className="space-y-10 pb-10">
      {/* Hero Section */}
      <section className="bg-[#111827] border border-slate-800 rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[#10B981] text-xs font-medium">
            <Satellite className="w-3.5 h-3.5" />
            Agriculture Intelligence Module — Academic MVP
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F8FAFC]">
            TerraDrishti AI
          </h1>
          <p className="text-lg sm:text-xl text-[#38BDF8] font-medium">
            Earth Intelligence. Smarter Decisions.
          </p>
          <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
            Farmers, agricultural organizations, and land monitoring professionals often lack
            accessible tools to interpret raw satellite imagery. TerraDrishti AI combines real
            Copernicus Sentinel-2 surface reflectance data, Open-Meteo weather, and Gemini AI
            explanations into a transparent geospatial intelligence dashboard.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors"
            >
              Launch Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://github.com/Gautam5471/terradrishti-ai"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 border border-slate-700 text-[#F8FAFC] font-medium text-sm transition-colors"
            >
              <Github className="w-4 h-4" />
              View GitHub Repo
            </a>
          </div>
        </div>
      </section>

      {/* Problem Statement & Inspiration */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-2">
          <h2 className="text-base font-semibold text-[#F8FAFC]">Problem Statement</h2>
          <p className="text-sm text-[#94A3B8] leading-relaxed">
            Raw multispectral satellite scenes are gigabytes in size, require specialized GIS
            software to process, and are difficult for nontechnical users to interpret.
            TerraDrishti AI removes that barrier by computing real NDVI on small regions in seconds
            and explaining what the numbers mean.
          </p>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-2">
          <h2 className="text-base font-semibold text-[#F8FAFC]">Startup Inspiration: SatSure</h2>
          <p className="text-sm text-[#94A3B8] leading-relaxed">
            Inspired by Bengaluru-based Earth intelligence startup{' '}
            <a
              href="https://www.satsure.co/"
              target="_blank"
              rel="noreferrer"
              className="text-[#38BDF8] hover:underline"
            >
              SatSure
            </a>{' '}
            (Series B first close announced Nov 2026, ₹200 Cr targeted round led by Antariksh
            Venture Capital Fund). TerraDrishti AI is an original academic replication focused on
            accessible Agriculture Intelligence and transparent evidence traceability.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#F8FAFC]">Core Capabilities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[#10B981]">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">{f.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data Sources Footer */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#94A3B8]">
        <div>
          <strong className="text-[#F8FAFC]">Data Sources:</strong> Copernicus Sentinel-2 L2A via
          Element84 Earth Search STAC API &bull; Open-Meteo Forecast API &bull; Google Gemini API
        </div>
        <Link to="/about" className="text-[#38BDF8] hover:underline font-medium">
          Read Methodology &rarr;
        </Link>
      </section>
    </div>
  );
};

import React from 'react';
import { BookOpen, Cpu, Database, Globe, Satellite, ShieldAlert } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const ossProjects = [
    { name: 'Rasterio', license: 'BSD-3-Clause', role: 'Windowed COG reading & CRS reprojection' },
    { name: 'PySTAC Client', license: 'Apache-2.0', role: 'STAC API search for Sentinel-2 scenes' },
    { name: 'NumPy', license: 'BSD-3-Clause', role: 'Vectorized NDVI band math & masking' },
    { name: 'FastAPI', license: 'MIT', role: 'Async REST API & OpenAPI documentation' },
    { name: 'React & Leaflet', license: 'MIT / BSD-2-Clause', role: 'Interactive geospatial UI & map overlays' },
    { name: 'Earth Search', license: 'Apache-2.0', role: 'AWS public Sentinel-2 L2A STAC catalog' },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC] flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#10B981]" />
          About & Methodology
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          Technical architecture, startup research, scientific methodology, and limitations of
          TerraDrishti AI.
        </p>
      </div>

      {/* Startup Inspiration */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2">
        <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#38BDF8]" />
          Startup Inspiration & Verified Funding
        </h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          TerraDrishti AI is inspired by <strong className="text-[#F8FAFC]">SatSure</strong>, an
          Indian Earth intelligence and decision analytics company. In{' '}
          <strong className="text-[#F8FAFC]">November 2026</strong>, SatSure announced the first
          close of its <strong className="text-[#10B981]">INR 200 crore (~$21M) Series B</strong>{' '}
          funding round, led by an INR 60 crore (~$7M) investment from the Antariksh Venture
          Capital Fund (AVCF), anchored by IN-SPACe and managed by SIDBI Venture Capital. Earlier
          in June 2026, SatSure also received a ₹24.6 crore IN-SPACe Technology Adoption Fund grant.
        </p>
      </section>

      {/* NDVI Methodology */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2">
        <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
          <Satellite className="w-4 h-4 text-[#10B981]" />
          NDVI & Satellite Processing Methodology
        </h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          We query Copernicus Sentinel-2 Level-2A surface reflectance Cloud-Optimized GeoTIFFs
          (COGs) from Element84 Earth Search. Only the spatial window intersecting the selected
          bounding box is streamed via HTTP range requests. Using Band 04 (Red, 10m) and Band 08
          (NIR, 10m), plus the 20m Scene Classification Layer (SCL) to mask clouds, cloud shadows,
          and nodata pixels, we compute:
        </p>
        <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-3 font-mono text-xs text-[#10B981]">
          NDVI = (NIR - RED) / (NIR + RED)
        </div>
      </section>

      {/* AI & Originality */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2">
        <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#38BDF8]" />
          AI Implementation & Originality
        </h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          <strong className="text-[#F8FAFC]">Terra Assistant</strong> uses the official Google GenAI
          SDK (Gemini) with strict evidence grounding: the backend passes only measured NDVI
          statistics, vegetation distribution percentages, acquisition dates, and Open-Meteo
          weather timestamps. TerraDrishti AI&apos;s original contribution is pairing accessible
          agriculture intelligence with a transparent{' '}
          <strong className="text-[#F8FAFC]">Evidence Traceability Panel</strong>.
        </p>
      </section>

      {/* Open Source Stack */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
          <Database className="w-4 h-4 text-[#10B981]" />
          Open-Source Ecosystem
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {ossProjects.map((proj) => (
            <div key={proj.name} className="bg-[#0F172A] border border-slate-800 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#F8FAFC]">{proj.name}</span>
                <span className="text-[#38BDF8]">{proj.license}</span>
              </div>
              <p className="text-[#94A3B8] mt-1">{proj.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scientific Limitations & Future Scope */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2">
        <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#F59E0B]" />
          Scientific Limitations & Future Scope
        </h2>
        <ul className="list-disc list-inside text-sm text-[#94A3B8] space-y-1">
          <li>
            NDVI is a general indicator of green vegetation density; it cannot alone diagnose crop
            diseases, nutrient deficiencies, or exact yield.
          </li>
          <li>
            Optical Sentinel-2 imagery is affected by heavy cloud cover; current weather is
            fetched separately from historical satellite acquisition dates.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Future Scope:</strong> Expanding into agricultural
            insurance claims, forestry carbon monitoring, rural banking credit scoring, and
            infrastructure change detection.
          </li>
        </ul>
      </section>

      <div className="text-xs text-[#94A3B8] pt-2 flex flex-wrap items-center justify-between gap-2">
        <span>
          Developed by <strong className="text-[#F8FAFC]">Gautam Kumar</strong> &bull;
          Assignment-8: AI-Powered Startup Replication Challenge
        </span>
        <a
          href="https://github.com/Gautam5471/Assign-08_Web"
          target="_blank"
          rel="noreferrer"
          className="text-[#38BDF8] hover:underline font-medium"
        >
          GitHub Repository (Assign-08_Web) &rarr;
        </a>
      </div>
    </div>
  );
};

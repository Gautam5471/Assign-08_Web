# TerraDrishti AI

**Earth Intelligence. Smarter Decisions.**

An open-source, AI-powered **Agriculture Intelligence** platform that transforms real Copernicus Sentinel-2 satellite observations and live Open-Meteo weather into accessible, evidence-grounded vegetation insights.

---

## 1. Product Overview

TerraDrishti AI enables farmers, agricultural students, agronomists, and land monitoring professionals to select any geographic region in India on an interactive map, compute real Normalized Difference Vegetation Index (NDVI) from Sentinel-2 Level-2A surface reflectance bands, view current weather and 5-day forecasts, and ask **Terra Assistant** (powered by Google Gemini) for plain-language interpretations backed by an **Evidence Traceability Panel**.

## 2. Problem Statement

Raw multispectral satellite scenes are multi-gigabyte files stored in UTM projections that require specialized GIS software to open and interpret. Nontechnical agricultural users lack accessible tools to inspect vegetation conditions and understand what satellite metrics actually indicate—and what they do not.

## 3. Startup Inspiration & Verified Funding Reference

- **Startup Inspiration:** [SatSure](https://www.satsure.co/) ([Concept Reference](https://concept.satsure.in/))
- **Verified Funding Eligibility (within 6-month window of Dec 18, 2026):**
  - **Series B (First Close):** Announced **November 2026** — **INR 200 crore (~USD 21–24 million)** targeted round, with the first close led by **INR 60 crore (~USD 7 million)** from **Antariksh Venture Capital Fund (AVCF)** (anchored by IN-SPACe, managed by SIDBI Venture Capital).
  - **IN-SPACe Grant:** **INR 24.6 crore** Technology Adoption Fund (TAF) grant awarded in **June 2026** for *Dhaarini* (sovereign LEO foundation model).
- See [docs/STARTUP_RESEARCH.md](docs/STARTUP_RESEARCH.md) for full details.

## 4. Target Audience & Proposed Business Model

- **Target Audience:** Farmers, agricultural students, FPOs, agronomists, and land monitoring researchers.
- **Proposed Business Model (Conceptual):** Free basic regional NDVI snapshots; subscription-based multi-date monitoring & anomaly alerts; custom historical audit reports; enterprise geospatial APIs. *(No payment system is implemented in this MVP.)*

## 5. Originality

TerraDrishti AI's original contribution is combining **zero-download windowed Sentinel-2 NDVI processing**, **live Open-Meteo weather**, **evidence-grounded Gemini AI explanations (English & Hindi)**, and a transparent **Evidence Traceability Panel** in one lightweight platform—explicitly separating measured observations from AI interpretations.

## 6. Core Features

- Interactive React Leaflet map centered on India with click-to-select coordinates and 3 verified agricultural presets (Punjab Ludhiana, Haryana Karnal, Uttar Pradesh Meerut)
- Real-time Sentinel-2 L2A STAC search & windowed COG reading (B04 Red, B08 NIR, SCL cloud/shadow mask)
- Real NDVI calculation (`(NIR - RED) / (NIR + RED)`) with nodata/zero-denominator/cloud masking and georeferenced PNG overlay + opacity slider
- Vegetation distribution chart (Recharts) and metric cards (Mean, Median, Min/Max, Valid Pixel Coverage)
- Live Open-Meteo weather & 5-day forecast (clearly separated from historical satellite acquisition dates)
- **Terra Assistant** (Gemini AI) with structured insights and custom Q&A in English and Hindi
- **Evidence Traceability Panel** exposing scene ID, acquisition date, resolution, methodology, and limitations
- Persistent analysis history via Supabase PostgreSQL

## 7. Architecture

```mermaid
flowchart LR
    U[User Browser - React + Leaflet + Recharts] -->|REST JSON| API[FastAPI Backend on Render]
    API -->|STAC Search & COG Window Read| STAC[Element84 Earth Search STAC / AWS S2 COGs]
    API -->|Current & 5-Day Weather| OM[Open-Meteo API]
    API -->|Grounded Prompt| GEM[Google Gemini API]
    API -->|Persist & Query| DB[(Supabase PostgreSQL)]
```

## 8. Technology Stack & Open-Source References

| Technology | License | Role |
|---|---|---|
| [React](https://github.com/facebook/react) | MIT | Frontend UI framework |
| [Leaflet](https://github.com/Leaflet/Leaflet) | BSD-2-Clause | Interactive geospatial map & overlays |
| [FastAPI](https://github.com/fastapi/fastapi) | MIT | Async Python REST API & Swagger docs |
| [Rasterio](https://github.com/rasterio/rasterio) | BSD-3-Clause | Windowed COG reading & CRS transforms |
| [PySTAC Client](https://github.com/stac-utils/pystac-client) | Apache-2.0 | STAC API scene discovery |
| [NumPy](https://github.com/numpy/numpy) | BSD-3-Clause | Vectorized NDVI & mask computation |
| [Earth Search](https://github.com/Element84/earth-search) | Apache-2.0 | Public Sentinel-2 L2A STAC catalog |

## 9. Real Data Sources & NDVI Methodology

- **Satellite:** Copernicus Sentinel-2 Level-2A surface reflectance COGs via `https://earth-search.aws.element84.com/v1` (contains modified Copernicus Sentinel data).
- **NDVI Formula:** `NDVI = (NIR - RED) / (NIR + RED)` using Band 08 (NIR, 10m) and Band 04 (Red, 10m), with Scene Classification Layer (SCL, 20m) masking classes `0, 1, 3, 8, 9, 10`.
- **Weather:** Open-Meteo Forecast API (`https://api.open-meteo.com/v1/forecast`).

## 10. Installation & Local Development

### Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Fill GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
PYTHONPATH=. uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Database Setup (Supabase)
Run `backend/supabase_schema.sql` in your Supabase SQL Editor to create the `analyses` table.

## 11. Environment Variables

- **Backend (`backend/.env.example`):** `GEMINI_API_KEY`, `GEMINI_MODEL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FRONTEND_URL`, `STAC_API_URL`
- **Frontend (`frontend/.env.example`):** `VITE_API_BASE_URL`

## 12. API Endpoints (Swagger at `/docs`)

- `GET /api/health` — Backend & integration status
- `POST /api/analyze` — Run Sentinel-2 NDVI + Open-Meteo weather analysis
- `GET /api/weather` — Fetch weather for coordinates
- `POST /api/ai/insights` — Generate grounded Gemini AI insights
- `GET /api/history` — List recent saved analyses
- `GET /api/history/{id}` — Retrieve saved analysis details
- `GET /api/data-sources` — Provider & methodology metadata

## 13. Deployment & Links

- **GitHub Repository:** https://github.com/Gautam5471/terradrishti-ai
- **Live Frontend URL:** *Pending Vercel deployment*
- **Live Backend URL:** *Pending Render deployment*
- **Personal Portfolio:** *Pending custom domain connection* (`portfolio/index.html`)
- **YouTube Demonstration:** *Pending recording & upload*

## 14. Known Limitations & Future Scope

- **Limitations:** Optical Sentinel-2 imagery cannot penetrate clouds; NDVI is a general vegetation density indicator and cannot alone diagnose crop diseases, pests, or soil fertility; public demonstration mode shares analysis history without user authentication.
- **Future Scope:** Crop insurance claim verification, forestry monitoring, rural banking credit analytics, infrastructure change detection, and Sentinel-1 SAR radar integration.

---

**Developer:** Gautam Kumar • **License:** [MIT](LICENSE)
# Assign-08_Web

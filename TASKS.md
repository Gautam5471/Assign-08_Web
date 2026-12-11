# TerraDrishti AI — Implementation Checklist

- [x] Inspect workspace, toolchain, and GitHub CLI auth
- [x] Verify SatSure funding eligibility (Series B first close Nov 2026, ₹200 Cr / ~$21M; IN-SPACe TAF grant Jun 2026)
- [x] Verify Earth Search STAC API (`sentinel-2-l2a`: `red`, `nir`, `scl`) & Open-Meteo API
- [x] Phase 1: Project structure, dependencies, `.gitignore`, `.env.example`, `LICENSE`
- [x] Phase 2: FastAPI backend (STAC search, rasterio window reading, NDVI + PNG overlay, Open-Meteo, rate limit, SSRF guard)
- [x] Phase 2 Verification: All 3 India presets (Punjab, Haryana, UP) returned real Nov 2026 Sentinel-2 scenes; 6/6 pytest unit tests passed
- [x] Phase 3: React + Vite + Tailwind + Leaflet frontend (Landing, Intelligence Dashboard, Analysis History, About & Methodology) + `npm run build` passed
- [x] Phase 4 (Code): Gemini AI (`Terra Assistant`) & Supabase PostgreSQL persistence (`supabase_schema.sql`) implemented
- [ ] Phase 4 (Credentials): Configure `.env` with `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` & verify live E2E
- [ ] Phase 5: Push to public GitHub repo `Gautam5471/Assign-08_Web`, deploy backend to Render, deploy frontend to Vercel, verify live URLs
- [ ] Phase 6: Capture live screenshots for `README.md`, deploy/update developer portfolio & custom domain
- [ ] Phase 7: Developer records & uploads YouTube presentation and submits assignment

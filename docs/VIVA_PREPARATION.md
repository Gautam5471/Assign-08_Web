# TerraDrishti AI — Viva Preparation (22 Q&A)

1. **What is the objective of TerraDrishti AI?**  
   To make real satellite vegetation monitoring accessible to nontechnical users by combining Copernicus Sentinel-2 NDVI analysis, Open-Meteo weather, evidence-grounded Gemini AI insights, and transparent metadata traceability.

2. **Which startup inspired this project, and how does it meet the 6-month funding rule?**  
   SatSure (Bengaluru). In November 2026 (within the 6-month window before Dec 18, 2026), SatSure announced the first close of its INR 200 crore (~$21M) Series B round led by Antariksh Venture Capital Fund.

3. **What is the original contribution of TerraDrishti AI?**  
   The **Evidence Traceability Panel** paired with lightweight, zero-download windowed NDVI analysis and evidence-grounded AI—ensuring users see exact scene IDs, acquisition dates, valid pixel coverage, and scientific limits alongside AI explanations.

4. **What satellite dataset do you use?**  
   Copernicus Sentinel-2 Level-2A (surface reflectance) Cloud-Optimized GeoTIFFs hosted on AWS and indexed via Element84's Earth Search STAC API.

5. **What is a STAC API?**  
   SpatioTemporal Asset Catalog (STAC) is an open specification for indexing geospatial data by bounding box, time range, and properties like cloud cover (`eo:cloud_cover`), allowing us to search scenes before reading pixels.

6. **Which Sentinel-2 spectral bands are used and why?**  
   Band 04 (`red`, 10m) and Band 08 (`nir`, 10m) because healthy green chlorophyll absorbs red light and strongly reflects near-infrared light. We also use `scl` (Scene Classification Layer, 20m) to mask clouds and shadows.

7. **What is the NDVI formula and its valid range?**  
   `NDVI = (NIR - RED) / (NIR + RED)`. Values range from `-1.0` to `+1.0`. Negative values typically indicate water/non-vegetated surfaces; `0.0–0.2` sparse/bare soil; `0.2–0.5` moderate vegetation; `>= 0.5` dense vegetation.

8. **How do you handle division by zero and invalid pixels?**  
   We mask out `nodata`, raw `0` fill values, SCL cloud/shadow/cirrus classes (`0, 1, 3, 8, 9, 10`), and any pixel where `|NIR + RED| <= 1e-6`, setting them to `NaN` before computing statistics.

9. **Why don't you download entire Sentinel-2 scenes?**  
   A full Sentinel-2 scene is ~800 MB–1 GB. Using Cloud-Optimized GeoTIFFs (COGs) with `rasterio.windows.from_bounds`, we fetch only the ~4 km × 4 km bounding box via HTTP range requests, keeping memory and latency low for free-tier hosting.

10. **How do you align the 20m SCL mask with the 10m Red and NIR bands?**  
    We read the Red band window first to get its exact pixel `(height, width)` shape, then read the SCL window with `out_shape=(height, width)` using `Resampling.nearest` so class integers are preserved without interpolation artifacts.

11. **How is the NDVI map overlay generated?**  
    The NDVI matrix is mapped to an RGBA NumPy array (transparent for masked pixels, color-ramped for valid pixels), encoded as a base64 PNG via Pillow, and placed on Leaflet using `ImageOverlay` with the exact reprojected WGS84 bounds.

12. **Why is FastAPI used for the backend?**  
    FastAPI provides async I/O (`httpx`, `asyncio.gather` for parallel satellite + weather calls), automatic Pydantic validation, and built-in Swagger/OpenAPI documentation at `/docs`.

13. **What is the role of React and Leaflet on the frontend?**  
    React + TypeScript + Tailwind CSS provide the responsive dark geospatial dashboard, while React Leaflet renders the interactive map, bounding box rectangle, click-to-select marker, and NDVI overlay.

14. **Why did you choose Supabase PostgreSQL?**  
    Supabase provides managed PostgreSQL with JSONB support, ideal for storing structured NDVI metrics alongside flexible `vegetation_distribution`, `weather_data`, `ai_summary`, and `source_metadata` JSONB columns.

15. **Why don't you store satellite rasters in PostgreSQL?**  
    Storing binary rasters bloats relational databases and slows queries. Instead, we store metadata, summary statistics, and scene IDs so any analysis remains reproducible.

16. **How is Gemini API integrated in Terra Assistant?**  
    Using the official `google-genai` Python SDK on the backend only (`GEMINI_API_KEY` never exposed to the frontend), requesting structured JSON output in English or Hindi.

17. **How do you prevent AI hallucinations?**  
    We pass only measured NDVI stats, pixel coverage, acquisition date, and weather timestamps in the prompt, and explicitly instruct Gemini never to invent numbers, never claim current weather caused past vegetation, and never diagnose crop diseases.

18. **What happens if Gemini or Supabase is unavailable?**  
    If Gemini fails or the key is missing, the backend returns `status: "unavailable"` plus a separately labeled deterministic metric summary. If Supabase is not configured, analysis still works and clearly reports `persistence_status: "not_configured"`.

19. **What security measures are implemented?**  
    Backend-only API keys, coordinate & radius validation, SSRF host allowlisting (`ssrf.py`), sliding-window rate limiting, concurrency semaphore (`MAX_CONCURRENT_ANALYSES=2`), CORS restrictions, and sanitized error messages.

20. **What are the scientific limitations of NDVI?**  
    NDVI saturates in very dense canopies, is sensitive to soil background in sparse crops, cannot distinguish crop species or specific diseases, and optical Sentinel-2 cannot penetrate clouds.

21. **Why do you separate current weather from satellite acquisition date?**  
    Sentinel-2 revisits every ~5 days and may be days or weeks old due to clouds, whereas Open-Meteo provides current weather. Separating their timestamps prevents false causal claims.

22. **How is the application deployed?**  
    Frontend on Vercel (`vercel.json` SPA rewrites), Backend on Render (`render.yaml` Python web service), Database on Supabase PostgreSQL, and source code on public GitHub.

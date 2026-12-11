# TerraDrishti AI — YouTube Presentation Script (6–8 Minutes)

**Presenter:** Gautam Kumar  
**Project:** TerraDrishti AI — *Earth Intelligence. Smarter Decisions.*  
**Target Duration:** ~7 minutes 30 seconds

---

## 0:00–0:40 — Introduction
> "Hello everyone, I am Gautam Kumar, and this is **TerraDrishti AI** — *Earth Intelligence. Smarter Decisions.* — built for Assignment-8: the AI-Powered Startup Replication Challenge. TerraDrishti AI is an open, full-stack geospatial intelligence platform focused on **Agriculture Intelligence**, turning raw satellite observations and live weather into clear, verifiable insights."

## 0:40–1:30 — Problem Statement
> "Farmers, agricultural students, and land monitoring professionals often lack accessible tools to understand vegetation conditions from space. Raw Sentinel-2 satellite scenes are gigabytes in size, stored in UTM map projections, and require specialized GIS tools to open. Even when someone gets a vegetation number, they rarely know whether clouds were masked properly or what the number actually means on the ground."

## 1:30–2:15 — Startup Research & Eligibility
> "This project is inspired by **SatSure**, a Bengaluru-based Earth intelligence startup. SatSure combines satellite imagery, weather data, and AI for agriculture, banking, insurance, and infrastructure. It satisfies the six-month eligibility window: in **November 2026**, SatSure announced the first close of its **INR 200 crore (~$21 million) Series B** round led by Antariksh Venture Capital Fund, alongside a **₹24.6 crore IN-SPACe grant** in June 2026. Rather than copying SatSure's enterprise suite, TerraDrishti AI replicates the core agricultural intelligence workflow using open-source tools."

## 2:15–3:00 — Proposed Solution & Originality
> "TerraDrishti AI's original contribution is combining four things in one lightweight workflow: windowed Copernicus Sentinel-2 NDVI analysis, real Open-Meteo weather, evidence-grounded Gemini AI explanations in English and Hindi, and an **Evidence Traceability Panel** that shows the exact scene ID, acquisition date, cloud masking coverage, and scientific limitations for every single result."

## 3:00–5:00 — Live Demonstration
*[Screen: Open Landing Page -> Click "Launch Dashboard"]*  
> "Let's launch the Intelligence Dashboard. On the interactive React Leaflet map centered on India, I can click anywhere or pick one of our three verified agricultural presets — Punjab (Ludhiana), Haryana (Karnal), or Uttar Pradesh (Meerut). Let's select **Punjab (Ludhiana)** and click **Analyze Region**."  
*[Wait for analysis to complete]*  
> "In a few seconds, the backend queried the Element84 Earth Search STAC API, streamed only the 4 km × 4 km window of Red (Band 4), Near-Infrared (Band 8), and Scene Classification (SCL) bands, masked out clouds and nodata, and computed real NDVI. Here on the map is the georeferenced NDVI overlay with an opacity slider and color legend. Below are the measured metrics — Mean NDVI, Median NDVI, Min/Max, Valid Pixel Coverage — and the Vegetation Distribution chart. Next to it is current weather and a 5-day forecast from Open-Meteo, clearly separated from the historical satellite acquisition date."

## 5:00–6:00 — AI Integration (Terra Assistant)
*[Screen: Scroll to Terra Assistant]*  
> "Now let's look at **Terra Assistant**, powered by Google's Gemini API. Notice that Gemini receives only the measured NDVI statistics, pixel coverage, and weather timestamps — it is strictly instructed never to invent measurements or diagnose crop diseases from NDVI alone. I can click a sample question like *'What should a farmer investigate?'* or switch to **Hindi** for local accessibility."

## 6:00–7:00 — Technology, Architecture & History
*[Screen: Open Analysis History & About Page]*  
> "Every completed analysis is persisted in **Supabase PostgreSQL**, and we can inspect past runs in the **Analysis History** page. Under the hood, the frontend is React, TypeScript, Tailwind CSS, Leaflet, and Recharts deployed on Vercel; the backend is Python FastAPI with Rasterio, PySTAC Client, NumPy, and the official Google GenAI SDK deployed on Render."

## 7:00–7:40 — Limitations & Future Scope
> "Scientifically, NDVI is a general indicator of green vegetation density — it cannot diagnose specific crop diseases or soil nutrients without ground verification, and optical imagery is limited by clouds. In the future, this architecture can expand into crop insurance verification, forestry monitoring, rural credit analytics, and Sentinel-1 SAR all-weather radar."

## 7:40–8:00 — Conclusion
*[Screen: Show GitHub Repo, Live URL, and Portfolio]*  
> "All code, documentation, and tests are available in my public GitHub repository `terradrishti-ai`, linked from my personal developer portfolio. Thank you for watching!"

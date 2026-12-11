# Startup Research — SatSure & TerraDrishti AI

## 1. Startup Overview: SatSure

- **Company:** SatSure Analytics India Pvt. Ltd.
- **Website:** https://www.satsure.co/
- **Product Reference:** https://concept.satsure.in/
- **Headquarters:** Bengaluru, India
- **Core Domain:** Earth Observation (EO), Geospatial AI, Decision Intelligence

SatSure builds Earth-intelligence and decision-analytics platforms that fuse multispectral satellite imagery, weather feeds, and machine learning to deliver actionable insights across agriculture, banking/rural credit, crop insurance, forestry, and infrastructure.

---

## 2. Verified Funding Eligibility (Within 6-Month Assignment Window)

Assignment deadline: **18 December 2026** (6-month window: **18 June 2026 – 18 December 2026**).

- **Verified Round:** Series B (First Close)
- **Announcement Date:** **November 2026** (within 1 month of project development — **ELIGIBLE**)
- **Amount:** **INR 200 crore (~USD 21–24 million)** targeted Series B round; first close led by **INR 60 crore (~USD 7 million)** investment from **Antariksh Venture Capital Fund (AVCF)** (anchored by IN-SPACe, managed by SIDBI Venture Capital).
- **Additional 2026 Grant:** **INR 24.6 crore** grant awarded in **June 2026** under IN-SPACe's Technology Adoption Fund (TAF) to build *Dhaarini*, SatSure's sovereign Large Earth Observation (LEO) foundation model.
- **Reference Sources:**
  - https://www.satsure.co/
  - Economic Times / IndiaTimes (Nov 2026 Series B coverage)
  - BusinessWire / FinSMEs / Business Standard (Nov 2026 Series B coverage)
  - SatSure official announcement (June 2026 IN-SPACe TAF grant)

---

## 3. Problem Statement

Farmers, agricultural students, agronomists, and land monitoring professionals often lack accessible tools to interpret satellite observations. Raw Sentinel-2 scenes are multi-gigabyte archives in UTM projections that require GIS expertise and specialized software to process. TerraDrishti AI bridges this gap by automating windowed spectral retrieval, NDVI calculation, weather pairing, and plain-language AI interpretation.

---

## 4. Proposed Target Audience

- Farmers and farmer-producer organizations (FPOs)
- Agricultural students and academic researchers
- Agronomists and agricultural extension officers
- Land monitoring and environmental professionals

---

## 5. Proposed Business Model (Conceptual)

*(Note: No payment gateway is implemented in this academic MVP.)*

1. **Freemium Basic Analysis:** Free single-region NDVI & weather snapshots for students and smallholders.
2. **Subscription Monitoring:** Recurring multi-date NDVI tracking and anomaly alerts for FPOs and agronomists.
3. **Custom Historical Reports:** Downloadable seasonal vegetation and weather audit reports.
4. **Enterprise Geospatial APIs:** High-throughput regional monitoring for agri-fintech, insurance, and supply chains.

---

## 6. Industry Challenges

- Cloud contamination in optical satellite imagery during monsoon seasons
- High compute and bandwidth cost of downloading full satellite tiles
- Misinterpretation of vegetation indices (treating NDVI as a direct disease diagnosis)
- Lack of transparency in black-box AI recommendations

---

## 7. Relevant Open-Source Ecosystem

| Project | License | Role in TerraDrishti AI |
|---|---|---|
| **Rasterio** | BSD-3-Clause | Windowed Cloud-Optimized GeoTIFF reading and CRS coordinate transforms |
| **PySTAC Client** | Apache-2.0 | Querying Element84 Earth Search STAC API |
| **NumPy** | BSD-3-Clause | Vectorized NDVI band math and cloud/nodata masking |
| **FastAPI** | MIT | Async REST API backend with OpenAPI Swagger docs |
| **React** | MIT | Component-based frontend UI |
| **Leaflet** | BSD-2-Clause | Interactive map, bounding box selection, and NDVI ImageOverlay |
| **Earth Search** | Apache-2.0 | Public AWS STAC catalog for Copernicus Sentinel-2 L2A |

---

## 8. TerraDrishti AI Solution & Originality

- **Single Focused Module:** Agriculture Intelligence (intentionally avoiding enterprise bloat).
- **Zero-Download Windowed Processing:** Reads only the ~4 km × 4 km region of interest via HTTP range requests.
- **Original Contribution — Evidence Traceability Panel:** Every analysis exposes the exact satellite provider, scene ID, acquisition date, processing timestamp, spatial resolution, valid pixel coverage, NDVI formula, weather provider, and AI limitations side by side.
- **Distinction from SatSure:** SatSure is an enterprise multi-vertical platform (banking, insurance, KaleidEO satellites, proprietary LEO models). TerraDrishti AI is an open, lightweight, transparent educational/MVP platform built entirely on public open-data APIs and open-source geospatial libraries.

---

## 9. Future Opportunities

- Agricultural crop insurance claim verification
- Forestry canopy and carbon monitoring
- Rural banking / agri-credit risk assessment
- Infrastructure and land-use change monitoring
- Sentinel-1 SAR integration for all-weather monsoon monitoring

import json
import os
from google import genai
from google.genai import types

from app.core.config import get_settings
from app.core.security import sanitize_error_message
from app.models.models import (
    AIInsightsRequest,
    AIInsightsResponse,
    AIInsightsStructured,
)


DISCLAIMER_TEXT = (
    "AI interpretations are generated from measured Sentinel-2 NDVI statistics and Open-Meteo "
    "weather data. NDVI is a general indicator of green vegetation density and does not by itself "
    "diagnose crop disease, soil fertility, or yield. Always verify with ground inspection."
)


def build_deterministic_summary(req: AIInsightsRequest) -> str:
    """
    Separately labeled deterministic summary derived purely from measured thresholds.
    Never presented as AI-generated.
    """
    mean_v = req.mean_ndvi
    if mean_v < 0.0:
        band = "negative (indicative of water bodies, wet bare soil, or non-vegetated surfaces)"
    elif mean_v < 0.2:
        band = "low (indicative of sparse vegetation, fallow land, or bare soil)"
    elif mean_v < 0.5:
        band = "moderate (indicative of developing or moderately dense vegetation)"
    else:
        band = "high (indicative of dense or vigorous green vegetation)"

    weather_part = ""
    if req.weather_data and req.weather_data.current:
        c = req.weather_data.current
        weather_part = (
            f" Current weather at query time ({c.time}): {c.weather_condition}, "
            f"{c.temperature_c}°C, humidity {c.relative_humidity_pct}%, "
            f"wind {c.wind_speed_kmh} km/h."
        )

    return (
        f"[Deterministic Metric Summary — Not AI-Generated] "
        f"Location ({req.latitude}, {req.longitude}) recorded a mean NDVI of {req.mean_ndvi:.3f} "
        f"(range {req.min_ndvi:.3f} to {req.max_ndvi:.3f}, valid pixel coverage {req.valid_pixel_coverage:.1f}%) "
        f"from Sentinel-2 imagery acquired on {req.acquisition_date[:10]}. "
        f"Overall vegetation index is {band}.{weather_part}"
    )


def _build_evidence_prompt(req: AIInsightsRequest) -> str:
    dist = req.vegetation_distribution
    weather_block = "Weather data unavailable."
    if req.weather_data and req.weather_data.current:
        c = req.weather_data.current
        weather_block = (
            f"Current Weather (retrieved at {req.weather_data.retrieved_at}, observation time {c.time}): "
            f"Condition={c.weather_condition}, Temp={c.temperature_c} C, "
            f"Humidity={c.relative_humidity_pct}%, Precipitation={c.precipitation_mm} mm, "
            f"Wind={c.wind_speed_kmh} km/h."
        )

    lang_instruction = (
        "Respond in clear, simple Hindi (Devanagari script) suitable for Indian farmers and students."
        if req.language == "hi"
        else "Respond in clear, accessible English."
    )

    question_block = (
        f"\nUser's specific question: {req.question}\n"
        "Address this specific question in the 'answer' field using only the supplied evidence."
        if req.question
        else "\nProvide a general interpretation; set 'answer' to null."
    )

    return f"""You are Terra Assistant, an evidence-grounded Earth intelligence assistant for agriculture.
{lang_instruction}

STRICT RULES:
1. Use ONLY the supplied satellite and weather evidence below. Never invent measurements, dates, or historical trends.
2. Clearly distinguish measured observations (historical Sentinel-2 acquisition date vs current weather timestamp) from interpretations.
3. Do NOT claim current weather caused historical vegetation conditions.
4. Do NOT diagnose specific crop diseases, pest infestations, soil nutrients, or exact yield from NDVI alone.
5. Communicate uncertainty and recommend ground verification where appropriate.

SUPPLIED EVIDENCE:
- Location: {req.location_name or 'Selected Region'} ({req.latitude}, {req.longitude})
- Satellite Acquisition Date: {req.acquisition_date}
- Mean NDVI: {req.mean_ndvi}
- Median NDVI: {req.median_ndvi}
- Min NDVI: {req.min_ndvi}
- Max NDVI: {req.max_ndvi}
- Standard Deviation: {req.std_ndvi}
- Valid Cloud-Free Pixel Coverage: {req.valid_pixel_coverage}%
- Vegetation Distribution:
  * Water / Non-vegetated (< 0.0): {dist.water_non_veg_pct}%
  * Sparse / Bare (0.0 to 0.2): {dist.sparse_veg_pct}%
  * Moderate Vegetation (0.2 to 0.5): {dist.moderate_veg_pct}%
  * Dense / Vigorous Vegetation (>= 0.5): {dist.dense_veg_pct}%
- {weather_block}
- Known Data Limitations: 10m Sentinel-2 spatial resolution; cloud/shadow masking via SCL; NDVI saturates in very dense canopies and cannot identify specific crop species or diseases.
{question_block}

Return a JSON object with exact keys:
- "vegetation_summary": string
- "environmental_concerns": string
- "weather_observations": string
- "monitoring_recommendations": string
- "data_limitations": string
- "answer": string or null
"""


def generate_terra_insights(req: AIInsightsRequest) -> AIInsightsResponse:
    """Generate grounded agricultural insights via the official Google GenAI SDK."""
    settings = get_settings()
    api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
    det_summary = build_deterministic_summary(req)

    if not api_key.strip():
        return AIInsightsResponse(
            status="unavailable",
            model=settings.GEMINI_MODEL,
            language=req.language,
            insights=None,
            deterministic_summary=det_summary,
            disclaimer=DISCLAIMER_TEXT,
            error="GEMINI_API_KEY is not configured on the backend.",
        )

    try:
        client = genai.Client(
            api_key=api_key.strip(),
            http_options=types.HttpOptions(timeout=12000),
        )
        prompt = _build_evidence_prompt(req)

        primary_model = settings.GEMINI_MODEL.strip() or "gemini-3.5-flash-lite"
        candidate_models = [primary_model]
        for fallback in ("gemini-3.1-flash-lite", "gemini-3.5-flash"):
            if fallback not in candidate_models:
                candidate_models.append(fallback)

        response = None
        used_model = primary_model
        last_exc: Exception | None = None

        for model_name in candidate_models:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.2,
                        max_output_tokens=1024,
                    ),
                )
                used_model = model_name
                break
            except Exception as exc:
                last_exc = exc
                continue

        if response is None:
            raise last_exc or RuntimeError("All Gemini candidate models failed.")

        raw_text = (response.text or "").strip()
        parsed = json.loads(raw_text)
        structured = AIInsightsStructured(
            vegetation_summary=str(parsed.get("vegetation_summary", "")),
            environmental_concerns=str(parsed.get("environmental_concerns", "")),
            weather_observations=str(parsed.get("weather_observations", "")),
            monitoring_recommendations=str(parsed.get("monitoring_recommendations", "")),
            data_limitations=str(parsed.get("data_limitations", "")),
            answer=parsed.get("answer"),
        )
        return AIInsightsResponse(
            status="ok",
            model=used_model,
            language=req.language,
            insights=structured,
            deterministic_summary=det_summary,
            disclaimer=DISCLAIMER_TEXT,
            error=None,
        )
    except Exception as exc:
        return AIInsightsResponse(
            status="unavailable",
            model=settings.GEMINI_MODEL,
            language=req.language,
            insights=None,
            deterministic_summary=det_summary,
            disclaimer=DISCLAIMER_TEXT,
            error=f"Gemini request failed: {sanitize_error_message(exc)}",
        )

-- TerraDrishti AI — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to create the analyses table.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    bounding_box JSONB NOT NULL,
    location_name TEXT NOT NULL,
    satellite_scene_id TEXT NOT NULL,
    acquisition_date TIMESTAMPTZ NOT NULL,
    mean_ndvi DOUBLE PRECISION NOT NULL,
    median_ndvi DOUBLE PRECISION NOT NULL,
    min_ndvi DOUBLE PRECISION NOT NULL,
    max_ndvi DOUBLE PRECISION NOT NULL,
    valid_pixel_coverage DOUBLE PRECISION NOT NULL,
    vegetation_distribution JSONB NOT NULL,
    weather_data JSONB,
    ai_summary JSONB,
    source_metadata JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON public.analyses (created_at DESC);

-- Preserve Row Level Security (service_role retains privileged access)
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Grant privileges for Supabase service_role (required for sb_secret_ keys)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.analyses TO service_role;

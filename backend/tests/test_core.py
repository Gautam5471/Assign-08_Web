import numpy as np
import pytest
from fastapi.testclient import TestClient

from app.core.security import compute_bounding_box, validate_coordinates
from app.core.ssrf import SSRFError, validate_external_url
from app.main import app
from app.services.ndvi import compute_ndvi, render_ndvi_overlay_base64


def test_ndvi_formula_and_stats():
    red = np.array([[1000, 2000], [3000, 1000]], dtype=np.uint16)
    nir = np.array([[4000, 4000], [3000, 5000]], dtype=np.uint16)
    ndvi, mask, stats, dist = compute_ndvi(red, nir, red_scale=0.0001, nir_scale=0.0001)

    # Expected: (4000-1000)/5000=0.6, (4000-2000)/6000=0.3333, (3000-3000)/6000=0.0, (5000-1000)/6000=0.6667
    assert np.isclose(ndvi[0, 0], 0.6, atol=1e-3)
    assert np.isclose(ndvi[0, 1], 0.3333, atol=1e-3)
    assert np.isclose(ndvi[1, 0], 0.0, atol=1e-3)
    assert np.isclose(ndvi[1, 1], 0.6667, atol=1e-3)
    assert stats["valid_pixel_coverage"] == 100.0
    assert dist.total_valid_pixels == 4


def test_ndvi_zero_denominator_and_nodata_and_scl_masking():
    red = np.array([[0, 1000, 0], [2000, 1000, 1500]], dtype=np.float32)
    nir = np.array([[0, 3000, 0], [4000, 3000, 4500]], dtype=np.float32)
    # SCL: class 9 = high prob cloud at (0,1), class 3 = cloud shadow at (1,0)
    scl = np.array([[4, 9, 4], [3, 4, 4]], dtype=np.uint8)

    ndvi, mask, stats, _ = compute_ndvi(
        red,
        nir,
        scl=scl,
        red_scale=1.0,
        nir_scale=1.0,
        red_nodata=0.0,
        nir_nodata=0.0,
    )
    # (0,0): nodata 0 -> masked
    # (0,1): SCL 9 (cloud) -> masked
    # (0,2): nir + red = 0 -> masked (zero denominator)
    # (1,0): SCL 3 (cloud shadow) -> masked
    # (1,1): valid (3000-1000)/4000 = 0.5
    # (1,2): valid (4500-1500)/6000 = 0.5
    assert mask.sum() == 2
    assert np.isnan(ndvi[0, 0])
    assert np.isnan(ndvi[0, 1])
    assert np.isnan(ndvi[0, 2])
    assert np.isnan(ndvi[1, 0])
    assert np.isclose(stats["mean_ndvi"], 0.5, atol=1e-4)
    assert stats["valid_pixel_coverage"] == pytest.approx(33.33, abs=0.1)


def test_ndvi_overlay_generation():
    ndvi = np.array([[-0.2, 0.1], [0.35, 0.7]], dtype=np.float32)
    mask = np.ones((2, 2), dtype=bool)
    b64 = render_ndvi_overlay_base64(ndvi, mask)
    assert b64.startswith("data:image/png;base64,")
    assert len(b64) > 50


def test_coordinate_validation_and_bbox():
    lat, lon = validate_coordinates(30.892, 75.815)
    assert lat == 30.892
    assert lon == 75.815

    with pytest.raises(ValueError):
        validate_coordinates(95.0, 75.0)
    with pytest.raises(ValueError):
        validate_coordinates(30.0, 200.0)

    bbox, area = compute_bounding_box(30.892, 75.815, 2.0)
    assert len(bbox) == 4
    assert bbox[0] < bbox[2]
    assert bbox[1] < bbox[3]
    assert area == 16.0

    with pytest.raises(ValueError):
        compute_bounding_box(30.892, 75.815, 10.0)


def test_ssrf_allowlist():
    assert validate_external_url("https://earth-search.aws.element84.com/v1").startswith("https://")
    assert validate_external_url("https://api.open-meteo.com/v1/forecast").startswith("https://")
    with pytest.raises(SSRFError):
        validate_external_url("http://127.0.0.1:8000/secret")
    with pytest.raises(SSRFError):
        validate_external_url("https://evil.example.com/steal")


def test_health_endpoint():
    client = TestClient(app)
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["service"] == "TerraDrishti AI"

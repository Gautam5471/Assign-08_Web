import base64
import io
import numpy as np
from PIL import Image
from app.models.models import VegetationDistribution


# Invalid / cloud / shadow Sentinel-2 SCL classes:
# 0: No Data, 1: Saturated/Defective, 3: Cloud Shadows,
# 8: Cloud Medium Prob, 9: Cloud High Prob, 10: Thin Cirrus
INVALID_SCL_CLASSES = (0, 1, 3, 8, 9, 10)


def compute_ndvi(
    red_raw: np.ndarray,
    nir_raw: np.ndarray,
    scl: np.ndarray | None = None,
    red_scale: float = 0.0001,
    red_offset: float = 0.0,
    nir_scale: float = 0.0001,
    nir_offset: float = 0.0,
    red_nodata: float | None = 0.0,
    nir_nodata: float | None = 0.0,
) -> tuple[np.ndarray, np.ndarray, dict[str, float], VegetationDistribution]:
    """
    Compute NDVI = (NIR - RED) / (NIR + RED) from raw spectral arrays.
    Handles nodata, SCL cloud/shadow masking, and zero-denominator protection.

    Returns:
        ndvi: float32 array with NaN for invalid pixels
        valid_mask: boolean array of valid pixels
        stats: dict with mean, median, min, max, std, valid_pixel_coverage
        distribution: VegetationDistribution breakdown
    """
    red_f = red_raw.astype(np.float32)
    nir_f = nir_raw.astype(np.float32)

    valid_mask = np.isfinite(red_f) & np.isfinite(nir_f)

    if red_nodata is not None:
        valid_mask &= red_f != float(red_nodata)
    if nir_nodata is not None:
        valid_mask &= nir_f != float(nir_nodata)

    # Raw 0 in Sentinel-2 L2A COGs represents nodata fill
    valid_mask &= (red_f != 0.0) & (nir_f != 0.0)

    if scl is not None and scl.shape == red_raw.shape:
        for bad_cls in INVALID_SCL_CLASSES:
            valid_mask &= scl != bad_cls

    red_refl = red_f * float(red_scale) + float(red_offset)
    nir_refl = nir_f * float(nir_scale) + float(nir_offset)

    # Require physically positive surface reflectance without clamping,
    # so negative BOA-offset pixels do not artificially inflate NDVI to 1.0.
    valid_mask &= (red_refl > 0.0) & (nir_refl > 0.0)

    denom = nir_refl + red_refl
    valid_mask &= np.abs(denom) > 1e-6

    ndvi = np.full(red_raw.shape, np.nan, dtype=np.float32)
    ndvi[valid_mask] = (nir_refl[valid_mask] - red_refl[valid_mask]) / denom[valid_mask]
    ndvi[valid_mask] = np.clip(ndvi[valid_mask], -1.0, 1.0)

    total_pixels = int(red_raw.size)
    valid_vals = ndvi[valid_mask]
    valid_count = int(valid_vals.size)
    coverage_pct = round((valid_count / total_pixels) * 100.0, 2) if total_pixels > 0 else 0.0

    if valid_count == 0:
        raise ValueError("No valid cloud-free pixels found in the selected region.")

    stats = {
        "mean_ndvi": round(float(np.mean(valid_vals)), 4),
        "median_ndvi": round(float(np.median(valid_vals)), 4),
        "min_ndvi": round(float(np.min(valid_vals)), 4),
        "max_ndvi": round(float(np.max(valid_vals)), 4),
        "std_ndvi": round(float(np.std(valid_vals)), 4),
        "valid_pixel_coverage": coverage_pct,
    }

    # General vegetation indicator categories (not crop disease diagnosis)
    water_non_veg = int(np.sum(valid_vals < 0.0))
    sparse_veg = int(np.sum((valid_vals >= 0.0) & (valid_vals < 0.2)))
    moderate_veg = int(np.sum((valid_vals >= 0.2) & (valid_vals < 0.5)))
    dense_veg = int(np.sum(valid_vals >= 0.5))

    distribution = VegetationDistribution(
        water_non_veg_pct=round((water_non_veg / valid_count) * 100.0, 2),
        sparse_veg_pct=round((sparse_veg / valid_count) * 100.0, 2),
        moderate_veg_pct=round((moderate_veg / valid_count) * 100.0, 2),
        dense_veg_pct=round((dense_veg / valid_count) * 100.0, 2),
        water_non_veg_pixels=water_non_veg,
        sparse_veg_pixels=sparse_veg,
        moderate_veg_pixels=moderate_veg,
        dense_veg_pixels=dense_veg,
        total_valid_pixels=valid_count,
    )

    return ndvi, valid_mask, stats, distribution


def render_ndvi_overlay_base64(ndvi: np.ndarray, valid_mask: np.ndarray) -> str:
    """
    Render a georeferenced RGBA PNG overlay from the NDVI matrix and return
    as a data:image/png;base64,... URI.
    """
    h, w = ndvi.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)

    # Color ramp:
    # < 0.0: Water / non-vegetated -> #38BDF8 (56, 189, 248)
    # 0.0 - 0.2: Sparse / bare -> #D97706 / #F59E0B (245, 158, 11)
    # 0.2 - 0.5: Moderate vegetation -> #84CC16 (132, 204, 22)
    # >= 0.5: Dense / vigorous vegetation -> #10B981 (16, 185, 129) / #059669
    water_mask = valid_mask & (ndvi < 0.0)
    sparse_mask = valid_mask & (ndvi >= 0.0) & (ndvi < 0.2)
    mod_mask = valid_mask & (ndvi >= 0.2) & (ndvi < 0.5)
    dense_mask = valid_mask & (ndvi >= 0.5)

    rgba[water_mask] = [56, 189, 248, 200]
    rgba[sparse_mask] = [245, 158, 11, 205]
    rgba[mod_mask] = [132, 204, 22, 215]
    rgba[dense_mask] = [16, 185, 129, 225]

    img = Image.fromarray(rgba, mode="RGBA")
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"

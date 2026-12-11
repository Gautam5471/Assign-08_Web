from datetime import date, timedelta
from typing import Any
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.windows import from_bounds
from pyproj import Transformer
from pystac_client import Client

from app.core.config import get_settings
from app.core.ssrf import validate_external_url
from app.services.ndvi import compute_ndvi, render_ndvi_overlay_base64


def _extract_scale_offset_nodata(
    asset: Any, dataset: rasterio.DatasetReader
) -> tuple[float, float, float | None]:
    """Read scale, offset, nodata from STAC asset metadata or rasterio dataset."""
    scale = 0.0001
    offset = 0.0
    nodata = dataset.nodata

    extra = getattr(asset, "extra_fields", {}) or {}
    raster_bands = extra.get("raster:bands")
    if isinstance(raster_bands, list) and raster_bands:
        band_meta = raster_bands[0]
        if "scale" in band_meta and band_meta["scale"] is not None:
            scale = float(band_meta["scale"])
        if "offset" in band_meta and band_meta["offset"] is not None:
            offset = float(band_meta["offset"])
        if "nodata" in band_meta and band_meta["nodata"] is not None:
            nodata = float(band_meta["nodata"])
    else:
        if dataset.scales and dataset.scales[0] not in (None, 1.0):
            scale = float(dataset.scales[0])
        if dataset.offsets and dataset.offsets[0] not in (None, 0.0):
            offset = float(dataset.offsets[0])

    return scale, offset, nodata


def _read_window_for_bbox(
    href: str,
    bbox_wgs84: list[float],
    target_shape: tuple[int, int] | None = None,
    resampling: Resampling = Resampling.bilinear,
    max_dim: int = 256,
) -> tuple[np.ndarray, float, float, float | None, list[list[float]]]:
    """
    Read only the spatial window intersecting bbox_wgs84 from a Cloud-Optimized GeoTIFF.
    Returns (array, scale, offset, nodata, leaflet_bounds[[south, west], [north, east]]).
    """
    validate_external_url(href)

    west, south, east, north = bbox_wgs84
    with rasterio.open(href) as src:
        transformer = Transformer.from_crs("EPSG:4326", src.crs, always_xy=True)
        minx, miny = transformer.transform(west, south)
        maxx, maxy = transformer.transform(east, north)

        # Ensure min < max
        left, right = min(minx, maxx), max(minx, maxx)
        bottom, top = min(miny, maxy), max(miny, maxy)

        win = from_bounds(left, bottom, right, top, transform=src.transform)
        win = win.intersection(rasterio.windows.Window(0, 0, src.width, src.height))
        if win.width < 1 or win.height < 1:
            raise ValueError("Selected region does not intersect satellite scene footprint.")

        if target_shape is not None:
            out_h, out_w = target_shape
        else:
            raw_h = max(1, int(round(win.height)))
            raw_w = max(1, int(round(win.width)))
            scale_factor = min(1.0, max_dim / max(raw_h, raw_w))
            out_h = max(16, int(round(raw_h * scale_factor)))
            out_w = max(16, int(round(raw_w * scale_factor)))

        arr = src.read(
            1,
            window=win,
            out_shape=(out_h, out_w),
            resampling=resampling,
        )

        # Compute exact WGS84 bounds of the read window for Leaflet ImageOverlay
        win_bounds = rasterio.windows.bounds(win, src.transform)
        inv_transformer = Transformer.from_crs(src.crs, "EPSG:4326", always_xy=True)
        w_lon, s_lat = inv_transformer.transform(win_bounds[0], win_bounds[1])
        e_lon, n_lat = inv_transformer.transform(win_bounds[2], win_bounds[3])
        leaflet_bounds = [[round(s_lat, 6), round(w_lon, 6)], [round(n_lat, 6), round(e_lon, 6)]]

        return arr, 0.0001, 0.0, src.nodata, leaflet_bounds


def search_and_process_sentinel2(
    bbox_wgs84: list[float],
    start_date: str | None = None,
    end_date: str | None = None,
    max_cloud_cover: float = 25.0,
) -> dict[str, Any]:
    """
    Query Element84 Earth Search STAC API for Sentinel-2 L2A scenes,
    read windowed Red (B04), NIR (B08), and SCL bands, compute NDVI,
    and generate a georeferenced PNG overlay.
    """
    settings = get_settings()
    stac_url = validate_external_url(settings.STAC_API_URL)

    today = date.today()
    end_dt = date.fromisoformat(end_date) if end_date else today
    start_dt = date.fromisoformat(start_date) if start_date else (end_dt - timedelta(days=45))

    client = Client.open(stac_url)

    # Try primary window, then expand up to 120 days if no clear scene found
    search_windows = [(start_dt, end_dt, max_cloud_cover)]
    if not start_date:
        search_windows.append((end_dt - timedelta(days=120), end_dt, min(40.0, max_cloud_cover + 15.0)))

    candidates = []
    for s_dt, e_dt, cloud_lim in search_windows:
        search = client.search(
            collections=["sentinel-2-l2a"],
            bbox=bbox_wgs84,
            datetime=f"{s_dt.isoformat()}T00:00:00Z/{e_dt.isoformat()}T23:59:59Z",
            query={"eo:cloud_cover": {"lt": cloud_lim}},
            max_items=8,
        )
        items = list(search.items())
        if items:
            # Sort by lowest cloud cover first, then most recent date
            items.sort(
                key=lambda it: (
                    float(it.properties.get("eo:cloud_cover", 100.0)),
                    -(it.datetime.timestamp() if it.datetime else 0.0),
                )
            )
            candidates = items
            break

    if not candidates:
        raise ValueError(
            "No Sentinel-2 L2A scenes with acceptable cloud cover were found for this region in the search window."
        )

    gdal_env = {
        "GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR",
        "AWS_NO_SIGN_REQUEST": "YES",
        "GDAL_HTTP_TIMEOUT": str(int(settings.REQUEST_TIMEOUT_SECONDS)),
        "GDAL_HTTP_MAX_RETRY": "2",
    }

    last_error: Exception | None = None
    with rasterio.Env(**gdal_env):
        for item in candidates[:6]:
            try:
                red_asset = item.assets.get("red")
                nir_asset = item.assets.get("nir")
                scl_asset = item.assets.get("scl")
                if not red_asset or not nir_asset:
                    continue

                red_href = validate_external_url(red_asset.href)
                nir_href = validate_external_url(nir_asset.href)

                # Read Red band first to determine exact target_shape and bounds
                with rasterio.open(red_href) as src_red:
                    red_scale, red_offset, red_nodata = _extract_scale_offset_nodata(red_asset, src_red)

                red_arr, _, _, _, leaflet_bounds = _read_window_for_bbox(
                    red_href,
                    bbox_wgs84,
                    target_shape=None,
                    resampling=Resampling.bilinear,
                    max_dim=min(256, settings.MAX_RASTER_DIM),
                )
                target_shape = red_arr.shape

                with rasterio.open(nir_href) as src_nir:
                    nir_scale, nir_offset, nir_nodata = _extract_scale_offset_nodata(nir_asset, src_nir)

                nir_arr, _, _, _, _ = _read_window_for_bbox(
                    nir_href,
                    bbox_wgs84,
                    target_shape=target_shape,
                    resampling=Resampling.bilinear,
                )

                scl_arr = None
                if scl_asset and scl_asset.href:
                    scl_href = validate_external_url(scl_asset.href)
                    scl_arr, _, _, _, _ = _read_window_for_bbox(
                        scl_href,
                        bbox_wgs84,
                        target_shape=target_shape,
                        resampling=Resampling.nearest,
                    )

                ndvi, valid_mask, stats, distribution = compute_ndvi(
                    red_raw=red_arr,
                    nir_raw=nir_arr,
                    scl=scl_arr,
                    red_scale=red_scale,
                    red_offset=red_offset,
                    nir_scale=nir_scale,
                    nir_offset=nir_offset,
                    red_nodata=red_nodata,
                    nir_nodata=nir_nodata,
                )

                if stats["valid_pixel_coverage"] < 5.0:
                    last_error = ValueError(
                        f"Scene {item.id} had only {stats['valid_pixel_coverage']}% valid pixels."
                    )
                    continue

                overlay_b64 = render_ndvi_overlay_base64(ndvi, valid_mask)
                acq_date = item.datetime.isoformat() if item.datetime else str(item.properties.get("datetime", ""))

                return {
                    "scene_id": item.id,
                    "acquisition_date": acq_date,
                    "cloud_cover_pct": round(float(item.properties.get("eo:cloud_cover", 0.0)), 2),
                    "stats": stats,
                    "distribution": distribution,
                    "ndvi_overlay_base64": overlay_b64,
                    "ndvi_overlay_bounds": leaflet_bounds,
                }
            except Exception as exc:
                last_error = exc
                continue

    raise ValueError(
        f"Unable to process a valid Sentinel-2 observation for this region. Detail: {last_error}"
    )

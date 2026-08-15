"""Single source of truth for the study area.

Kerala, August 2018 floods — Pamba river basin around
Chengannur / Pandanad / Aranmula (Pathanamthitta & Alappuzha).
One of the worst-hit belts; a clean valley-and-floodplain setting
with strong terrain signal, small enough to process on a laptop.
"""

AOI_NAME = "pamba_basin_kerala"

# Bounding box in WGS84 (EPSG:4326), degrees
AOI_BBOX = {"west": 76.50, "south": 9.15, "east": 76.85, "north": 9.45}

# (minx, miny, maxx, maxy) — shapely / geopandas convention
AOI_BOUNDS = (AOI_BBOX["west"], AOI_BBOX["south"],
              AOI_BBOX["east"], AOI_BBOX["north"])

# CRS constants used across the whole project
CRS_WGS84 = "EPSG:4326"    # geographic — raw DEM, GeoJSON out
CRS_METRIC = "EPSG:32643"  # UTM 43N — metric CRS for Kerala (slope/distance/area in meters)
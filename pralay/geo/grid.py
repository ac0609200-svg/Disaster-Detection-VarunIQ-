"""Analysis grid construction (fishnet)."""
import numpy as np
import geopandas as gpd
from shapely.geometry import box


def make_fishnet(bounds, cell_size, crs):
    """Regular square grid over `bounds` (minx, miny, maxx, maxy), in `crs`.
    cell_size is in the CRS's units (metres for UTM). Returns a GeoDataFrame."""
    minx, miny, maxx, maxy = bounds
    cells = [
        box(x, y, x + cell_size, y + cell_size)
        for x in np.arange(minx, maxx, cell_size)
        for y in np.arange(miny, maxy, cell_size)
    ]
    gdf = gpd.GeoDataFrame({"geometry": cells}, crs=crs)
    gdf["cell_id"] = range(len(gdf))
    return gdf
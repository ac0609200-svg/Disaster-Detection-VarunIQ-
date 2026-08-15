"""One-off ETL: load the processed risk grid GeoJSON into PostGIS."""
import os, sys
from pathlib import Path
import geopandas as gpd
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from geo.aoi import AOI_NAME

load_dotenv(ROOT / ".env")
db_url = os.getenv("DATABASE_URL")
assert db_url, "DATABASE_URL missing from .env"
engine = create_engine(db_url.replace("postgresql://", "postgresql+psycopg://"))

geojson = ROOT / "data" / "processed" / f"risk_grid_{AOI_NAME}.geojson"
gdf = gpd.read_file(geojson).to_crs("EPSG:4326")

gdf.to_postgis("risk_grid", engine, if_exists="replace", index=False)
with engine.connect() as conn:
    conn.execute(text(
        "CREATE INDEX IF NOT EXISTS risk_grid_geom_idx "
        "ON risk_grid USING GIST (geometry)"))
    n = conn.execute(text("SELECT count(*) FROM risk_grid")).scalar()
    conn.commit()
print(f"Loaded {n} cells into risk_grid ✓")
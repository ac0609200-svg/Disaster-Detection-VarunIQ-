from fastapi import APIRouter
from fastapi.responses import JSONResponse
from app.db import fetch_one

router = APIRouter(prefix="/risk", tags=["risk"])

@router.get("")
def risk_grid():
    sql = """
    SELECT json_build_object(
      'type', 'FeatureCollection',
      'features', COALESCE(json_agg(
        json_build_object(
          'type', 'Feature',
          'geometry', ST_AsGeoJSON(geometry)::json,
          'properties', json_build_object(
            'cell_id',    cell_id,
            'risk',       risk,
            'risk_level', risk_level,
            'risk_ml',    risk_ml,
            'flood_frac', flood_frac)
        )), '[]'::json)
    ) FROM risk_grid;
    """
    return JSONResponse(fetch_one(sql)[0])
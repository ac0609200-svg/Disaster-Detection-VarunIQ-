from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.db import pool, fetch_one
from app.api.routes_risk import router as risk_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open()
    pool.wait()          # block until a connection is ready (fail fast if DB is down)
    yield
    pool.close()

app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(risk_router)

@app.get("/health")
def health():
    row = fetch_one("SELECT version(), PostGIS_Full_Version();")
    return {
        "status": "ok",
        "postgres": row[0].split(" on ")[0] if row else None,
        "postgis": row[1] if row else None,
    }
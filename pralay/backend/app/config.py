from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]  # backend/app/config.py -> repo root

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")
    database_url: str = "postgresql://pralay:pralay@localhost:5432/pralay"
    app_name: str = "Pralay Flood Intelligence API"

settings = Settings()
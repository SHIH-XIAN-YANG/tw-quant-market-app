from functools import lru_cache
from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "TW Quant Market API"
    database_url: str = "sqlite:///./tw_quant_market.sqlite3"
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    default_symbols: list[str] = ["2330.TW", "0050.TW", "00878.TW"]


@lru_cache
def get_settings() -> Settings:
    return Settings()

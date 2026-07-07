from __future__ import annotations

from datetime import date, timedelta

import pandas as pd

from app.providers.base import MarketDataProvider
from app.providers.mock_data import MockDataProvider
from app.providers.yahoo_finance import YahooFinanceProvider


class MarketDataService:
    def __init__(
        self,
        primary_provider: MarketDataProvider | None = None,
        fallback_provider: MarketDataProvider | None = None,
    ) -> None:
        self.primary_provider = primary_provider or YahooFinanceProvider()
        self.fallback_provider = fallback_provider or MockDataProvider()

    def get_ohlcv(self, symbol: str, start: str | None = None, end: str | None = None) -> pd.DataFrame:
        normalized_symbol = normalize_symbol(symbol)
        start, end = resolve_date_range(start, end)
        try:
            df = self.primary_provider.get_ohlcv(normalized_symbol, start, end)
            if not df.empty:
                return normalize_ohlcv(df)
        except Exception:
            pass
        return normalize_ohlcv(self.fallback_provider.get_ohlcv(normalized_symbol, start, end))

    def get_quote(self, symbol: str) -> dict:
        df = self.get_ohlcv(symbol, *last_n_days(90))
        normalized_symbol = normalize_symbol(symbol)
        if df.empty:
            return {
                "symbol": normalized_symbol,
                "name": normalized_symbol,
                "latest_date": None,
                "latest_price": None,
                "previous_close": None,
                "change": None,
                "change_percent": None,
                "volume": None,
            }

        latest = df.iloc[-1]
        previous = df.iloc[-2] if len(df) > 1 else latest
        latest_price = float(latest["close"])
        previous_close = float(previous["close"])
        change = latest_price - previous_close
        change_percent = change / previous_close if previous_close else 0
        return {
            "symbol": normalized_symbol,
            "name": normalized_symbol,
            "latest_date": str(latest["date"]),
            "latest_price": round(latest_price, 4),
            "previous_close": round(previous_close, 4),
            "change": round(change, 4),
            "change_percent": round(change_percent, 6),
            "volume": int(latest["volume"]),
        }


def normalize_symbol(symbol: str) -> str:
    return symbol.strip().upper()


def resolve_date_range(start: str | None, end: str | None) -> tuple[str, str]:
    end_date = date.fromisoformat(end) if end else date.today()
    start_date = date.fromisoformat(start) if start else end_date - timedelta(days=365)
    if start_date > end_date:
        raise ValueError("start must be before or equal to end")
    return start_date.isoformat(), end_date.isoformat()


def last_n_days(days: int) -> tuple[str, str]:
    end = date.today()
    start = end - timedelta(days=days)
    return start.isoformat(), end.isoformat()


def normalize_ohlcv(df: pd.DataFrame) -> pd.DataFrame:
    columns = ["date", "open", "high", "low", "close", "volume"]
    normalized = df.loc[:, columns].copy()
    normalized["date"] = pd.to_datetime(normalized["date"]).dt.date.astype(str)
    for column in ["open", "high", "low", "close"]:
        normalized[column] = pd.to_numeric(normalized[column], errors="coerce").round(4)
    normalized["volume"] = pd.to_numeric(normalized["volume"], errors="coerce").fillna(0).astype(int)
    return normalized.dropna(subset=["open", "high", "low", "close"]).sort_values("date").reset_index(drop=True)

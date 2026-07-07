from datetime import timedelta

import pandas as pd

from app.providers.base import MarketDataProvider


class YahooFinanceProvider(MarketDataProvider):
    def get_ohlcv(self, symbol: str, start: str, end: str) -> pd.DataFrame:
        try:
            import yfinance as yf
        except ImportError as exc:
            raise RuntimeError("yfinance is not installed") from exc

        end_inclusive = pd.to_datetime(end) + timedelta(days=1)
        ticker = yf.Ticker(symbol)
        raw = ticker.history(
            start=start,
            end=end_inclusive.strftime("%Y-%m-%d"),
            interval="1d",
            auto_adjust=False,
        )
        if raw.empty:
            raise ValueError(f"No data returned by Yahoo Finance for {symbol}")

        df = raw.reset_index()
        date_column = "Date" if "Date" in df.columns else df.columns[0]
        normalized = pd.DataFrame(
            {
                "date": pd.to_datetime(df[date_column]).dt.date.astype(str),
                "open": pd.to_numeric(df["Open"], errors="coerce"),
                "high": pd.to_numeric(df["High"], errors="coerce"),
                "low": pd.to_numeric(df["Low"], errors="coerce"),
                "close": pd.to_numeric(df["Close"], errors="coerce"),
                "volume": pd.to_numeric(df["Volume"], errors="coerce").fillna(0).astype(int),
            }
        )
        normalized = normalized.dropna(subset=["open", "high", "low", "close"])
        if normalized.empty:
            raise ValueError(f"Yahoo Finance data for {symbol} could not be normalized")
        return normalized

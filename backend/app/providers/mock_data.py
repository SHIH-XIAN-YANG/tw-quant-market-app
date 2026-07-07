from hashlib import sha256

import numpy as np
import pandas as pd

from app.providers.base import MarketDataProvider


class MockDataProvider(MarketDataProvider):
    def get_ohlcv(self, symbol: str, start: str, end: str) -> pd.DataFrame:
        start_ts = pd.to_datetime(start)
        end_ts = pd.to_datetime(end)
        dates = pd.bdate_range(start_ts, end_ts)
        if dates.empty:
            return pd.DataFrame(columns=["date", "open", "high", "low", "close", "volume"])

        digest = sha256(symbol.upper().encode("utf-8")).hexdigest()
        seed = int(digest[:16], 16) % (2**32)
        rng = np.random.default_rng(seed)

        base_price = self._base_price(symbol)
        drift = 0.00035 if symbol.endswith(".TW") else 0.00025
        daily_returns = rng.normal(drift, 0.018, len(dates))
        close = base_price * np.cumprod(1 + daily_returns)
        open_ = close * (1 + rng.normal(0, 0.006, len(dates)))
        high = np.maximum(open_, close) * (1 + np.abs(rng.normal(0.006, 0.006, len(dates))))
        low = np.minimum(open_, close) * (1 - np.abs(rng.normal(0.006, 0.006, len(dates))))
        volume = rng.integers(800_000, 60_000_000, len(dates))

        return pd.DataFrame(
            {
                "date": dates.date.astype(str),
                "open": np.round(open_, 2),
                "high": np.round(high, 2),
                "low": np.round(low, 2),
                "close": np.round(close, 2),
                "volume": volume.astype(int),
            }
        )

    def _base_price(self, symbol: str) -> float:
        normalized = symbol.upper()
        if normalized.startswith("2330"):
            return 620
        if normalized.startswith("6488"):
            return 780
        if normalized.startswith("0050"):
            return 135
        if normalized.startswith("00878"):
            return 22
        if normalized.startswith("^TWII"):
            return 18_000
        return 80 + (sum(ord(char) for char in normalized) % 260)

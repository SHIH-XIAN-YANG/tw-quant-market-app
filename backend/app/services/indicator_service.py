from __future__ import annotations

import numpy as np
import pandas as pd


class IndicatorService:
    def calculate(self, ohlcv: pd.DataFrame) -> dict[str, list[float | None]]:
        close = pd.to_numeric(ohlcv["close"], errors="coerce")

        sma5 = close.rolling(5).mean()
        sma20 = close.rolling(20).mean()
        sma60 = close.rolling(60).mean()
        ema12 = close.ewm(span=12, adjust=False).mean()
        ema26 = close.ewm(span=26, adjust=False).mean()
        macd = ema12 - ema26
        macd_signal = macd.ewm(span=9, adjust=False).mean()
        rsi14 = self._rsi(close, 14)
        bb_middle = sma20
        rolling_std = close.rolling(20).std()
        bb_upper = bb_middle + 2 * rolling_std
        bb_lower = bb_middle - 2 * rolling_std

        return {
            "sma5": to_nullable_list(sma5),
            "sma20": to_nullable_list(sma20),
            "sma60": to_nullable_list(sma60),
            "ema12": to_nullable_list(ema12),
            "ema26": to_nullable_list(ema26),
            "macd": to_nullable_list(macd),
            "macd_signal": to_nullable_list(macd_signal),
            "rsi14": to_nullable_list(rsi14),
            "bb_upper": to_nullable_list(bb_upper),
            "bb_middle": to_nullable_list(bb_middle),
            "bb_lower": to_nullable_list(bb_lower),
        }

    def _rsi(self, close: pd.Series, window: int) -> pd.Series:
        delta = close.diff()
        gains = delta.clip(lower=0)
        losses = -delta.clip(upper=0)
        average_gain = gains.rolling(window).mean()
        average_loss = losses.rolling(window).mean()
        rs = average_gain / average_loss.replace(0, np.nan)
        rsi = 100 - (100 / (1 + rs))
        return rsi.fillna(50)


def to_nullable_list(series: pd.Series) -> list[float | None]:
    values: list[float | None] = []
    for value in series:
        if pd.isna(value):
            values.append(None)
        else:
            values.append(round(float(value), 4))
    return values

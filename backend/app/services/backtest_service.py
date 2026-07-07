from __future__ import annotations

from datetime import date

import pandas as pd

from app.services.indicator_service import IndicatorService
from app.services.market_data_service import MarketDataService, normalize_symbol


BACKTEST_ASSUMPTIONS = [
    "使用日 K 收盤價產生訊號並以同日收盤價成交，MVP 後續可改為下一交易日成交。",
    "不考慮滑價；手續費與交易稅目前設為 0，但服務保留 fee_rate 與 tax_rate 參數。",
    "不使用槓桿、不放空，每次買入或賣出皆以可用現金或持倉全倉進出。",
    "本回測僅供研究與系統展示，不構成任何投資建議。",
]


class BacktestService:
    def __init__(
        self,
        market_data_service: MarketDataService | None = None,
        indicator_service: IndicatorService | None = None,
    ) -> None:
        self.market_data_service = market_data_service or MarketDataService()
        self.indicator_service = indicator_service or IndicatorService()

    def run(
        self,
        symbol: str,
        start: date,
        end: date,
        initial_cash: float,
        strategy: str,
        params: dict,
    ) -> dict:
        df = self.market_data_service.get_ohlcv(symbol, start.isoformat(), end.isoformat())
        if len(df) < 2:
            raise ValueError("Not enough OHLCV data to run backtest")

        if strategy == "sma_cross":
            signals = self._sma_cross_signals(df, params)
        elif strategy == "rsi":
            signals = self._rsi_signals(df, params)
        else:
            raise ValueError(f"Unsupported strategy: {strategy}")

        fee_rate = float(params.get("fee_rate", 0))
        tax_rate = float(params.get("tax_rate", 0))
        return self._simulate(
            normalize_symbol(symbol),
            strategy,
            df,
            signals,
            initial_cash,
            fee_rate,
            tax_rate,
        )

    def _sma_cross_signals(self, df: pd.DataFrame, params: dict) -> list[str | None]:
        short_window = int(params.get("short_window", 5))
        long_window = int(params.get("long_window", 20))
        close = pd.to_numeric(df["close"], errors="coerce")
        short_ma = close.rolling(short_window).mean()
        long_ma = close.rolling(long_window).mean()

        signals: list[str | None] = [None] * len(df)
        for index in range(1, len(df)):
            if pd.isna(short_ma.iloc[index - 1]) or pd.isna(long_ma.iloc[index - 1]):
                continue
            was_below = short_ma.iloc[index - 1] <= long_ma.iloc[index - 1]
            is_above = short_ma.iloc[index] > long_ma.iloc[index]
            was_above = short_ma.iloc[index - 1] >= long_ma.iloc[index - 1]
            is_below = short_ma.iloc[index] < long_ma.iloc[index]
            if was_below and is_above:
                signals[index] = "BUY"
            elif was_above and is_below:
                signals[index] = "SELL"
        return signals

    def _rsi_signals(self, df: pd.DataFrame, params: dict) -> list[str | None]:
        lower = float(params.get("lower", 30))
        upper = float(params.get("upper", 70))
        indicators = self.indicator_service.calculate(df)
        rsi = indicators["rsi14"]

        signals: list[str | None] = [None] * len(df)
        for index, value in enumerate(rsi):
            if value is None:
                continue
            if value < lower:
                signals[index] = "BUY"
            elif value > upper:
                signals[index] = "SELL"
        return signals

    def _simulate(
        self,
        symbol: str,
        strategy: str,
        df: pd.DataFrame,
        signals: list[str | None],
        initial_cash: float,
        fee_rate: float,
        tax_rate: float,
    ) -> dict:
        # MVP execution model: same-day close execution, no leverage, no shorting,
        # zero default fee/tax, full-position entry/exit only.
        cash = float(initial_cash)
        shares = 0.0
        average_cost = 0.0
        trades = []
        equity_curve = []
        closed_returns: list[float] = []

        for index, row in df.iterrows():
            close = float(row["close"])
            signal = signals[index]
            date_str = str(row["date"])

            if signal == "BUY" and shares == 0 and cash > 0:
                gross_shares = cash / (close * (1 + fee_rate))
                shares = gross_shares
                cost = shares * close
                fee = cost * fee_rate
                cash -= cost + fee
                average_cost = close
                trades.append(
                    {
                        "date": date_str,
                        "side": "BUY",
                        "price": round(close, 4),
                        "shares": round(shares, 6),
                        "cash_after": round(cash, 4),
                        "equity_after": round(cash + shares * close, 4),
                        "reason": "signal",
                        "pnl": None,
                        "return_percent": None,
                    }
                )
            elif signal == "SELL" and shares > 0:
                proceeds = shares * close
                fee = proceeds * fee_rate
                tax = proceeds * tax_rate
                cash += proceeds - fee - tax
                pnl = (close - average_cost) * shares - fee - tax
                trade_return = (close - average_cost) / average_cost if average_cost else 0
                closed_returns.append(trade_return)
                trades.append(
                    {
                        "date": date_str,
                        "side": "SELL",
                        "price": round(close, 4),
                        "shares": round(shares, 6),
                        "cash_after": round(cash, 4),
                        "equity_after": round(cash, 4),
                        "reason": "signal",
                        "pnl": round(pnl, 4),
                        "return_percent": round(trade_return, 6),
                    }
                )
                shares = 0.0
                average_cost = 0.0

            equity = cash + shares * close
            equity_curve.append(
                {
                    "date": date_str,
                    "equity": round(equity, 4),
                    "cash": round(cash, 4),
                    "shares": round(shares, 6),
                    "close": round(close, 4),
                }
            )

        final_value = equity_curve[-1]["equity"]
        total_return = (final_value - initial_cash) / initial_cash
        days = max((pd.to_datetime(df.iloc[-1]["date"]) - pd.to_datetime(df.iloc[0]["date"])).days, 1)
        annualized_return = (final_value / initial_cash) ** (365.25 / days) - 1
        equity_series = pd.Series([point["equity"] for point in equity_curve])
        drawdowns = equity_series / equity_series.cummax() - 1
        max_drawdown = float(drawdowns.min())
        wins = len([value for value in closed_returns if value > 0])
        win_rate = wins / len(closed_returns) if closed_returns else 0

        return {
            "symbol": symbol,
            "strategy": strategy,
            "initial_cash": round(initial_cash, 4),
            "final_value": round(final_value, 4),
            "total_return": round(total_return, 6),
            "annualized_return": round(annualized_return, 6),
            "max_drawdown": round(max_drawdown, 6),
            "win_rate": round(win_rate, 6),
            "trade_count": len(trades),
            "equity_curve": equity_curve,
            "trades": trades,
            "assumptions": BACKTEST_ASSUMPTIONS,
        }

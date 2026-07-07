from __future__ import annotations

from datetime import date
from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field


class OHLCVPoint(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int


class OHLCVResponse(BaseModel):
    symbol: str
    data: list[OHLCVPoint]


class IndicatorResponse(BaseModel):
    symbol: str
    dates: List[str]
    indicators: Dict[str, List[Optional[float]]]


class QuoteResponse(BaseModel):
    symbol: str
    name: str
    latest_date: Optional[str]
    latest_price: Optional[float]
    previous_close: Optional[float]
    change: Optional[float]
    change_percent: Optional[float]
    volume: Optional[int]


class WatchlistCreate(BaseModel):
    symbol: str = Field(..., min_length=2, max_length=32)
    name: Optional[str] = None


class WatchlistResponse(BaseModel):
    items: list[QuoteResponse]


class BacktestRequest(BaseModel):
    symbol: str = Field(..., min_length=2, max_length=32)
    start: date
    end: date
    initial_cash: float = Field(..., gt=0)
    strategy: Literal["sma_cross", "rsi"]
    params: dict[str, Any] = Field(default_factory=dict)


class EquityPoint(BaseModel):
    date: str
    equity: float
    cash: float
    shares: float
    close: float


class Trade(BaseModel):
    date: str
    side: Literal["BUY", "SELL"]
    price: float
    shares: float
    cash_after: float
    equity_after: float
    reason: str
    pnl: Optional[float] = None
    return_percent: Optional[float] = None


class BacktestResponse(BaseModel):
    symbol: str
    strategy: str
    initial_cash: float
    final_value: float
    total_return: float
    annualized_return: float
    max_drawdown: float
    win_rate: float
    trade_count: int
    equity_curve: list[EquityPoint]
    trades: list[Trade]
    assumptions: list[str]


class MarketSummaryResponse(BaseModel):
    overview: list[QuoteResponse]
    movers: list[QuoteResponse]
    recent: list[QuoteResponse]
    backtest_summary: dict[str, Any]

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import IndicatorResponse, OHLCVResponse, QuoteResponse
from app.services.indicator_service import IndicatorService
from app.services.market_data_service import MarketDataService, normalize_symbol

router = APIRouter(prefix="/stocks", tags=["stocks"])
market_data_service = MarketDataService()
indicator_service = IndicatorService()


@router.get("/{symbol}/ohlcv", response_model=OHLCVResponse)
def get_ohlcv(
    symbol: str,
    start: Optional[str] = Query(default=None, description="YYYY-MM-DD"),
    end: Optional[str] = Query(default=None, description="YYYY-MM-DD"),
):
    try:
        df = market_data_service.get_ohlcv(symbol, start, end)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"symbol": normalize_symbol(symbol), "data": df.to_dict(orient="records")}


@router.get("/{symbol}/indicators", response_model=IndicatorResponse)
def get_indicators(
    symbol: str,
    start: Optional[str] = Query(default=None, description="YYYY-MM-DD"),
    end: Optional[str] = Query(default=None, description="YYYY-MM-DD"),
):
    try:
        df = market_data_service.get_ohlcv(symbol, start, end)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {
        "symbol": normalize_symbol(symbol),
        "dates": df["date"].astype(str).tolist(),
        "indicators": indicator_service.calculate(df),
    }


@router.get("/{symbol}/quote", response_model=QuoteResponse)
def get_quote(symbol: str):
    return market_data_service.get_quote(symbol)

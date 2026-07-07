from fastapi import APIRouter, HTTPException

from app.models.schemas import BacktestRequest, BacktestResponse
from app.services.backtest_service import BacktestService

router = APIRouter(prefix="/backtest", tags=["backtest"])
backtest_service = BacktestService()


@router.post("", response_model=BacktestResponse)
def run_backtest(payload: BacktestRequest):
    if payload.start > payload.end:
        raise HTTPException(status_code=400, detail="start must be before or equal to end")
    try:
        return backtest_service.run(
            payload.symbol,
            payload.start,
            payload.end,
            payload.initial_cash,
            payload.strategy,
            payload.params,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

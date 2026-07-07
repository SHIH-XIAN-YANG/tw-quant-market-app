from datetime import date, timedelta

from fastapi import APIRouter

from app.models.schemas import MarketSummaryResponse
from app.services.backtest_service import BacktestService
from app.services.market_data_service import MarketDataService

router = APIRouter(prefix="/market", tags=["market"])
market_data_service = MarketDataService()
backtest_service = BacktestService(market_data_service=market_data_service)

OVERVIEW_SYMBOLS = ["^TWII", "0050.TW", "00878.TW"]
TRACKED_SYMBOLS = ["2330.TW", "2317.TW", "2454.TW", "2412.TW", "6505.TW", "6488.TWO", "0050.TW", "00878.TW"]


@router.get("/summary", response_model=MarketSummaryResponse)
def get_market_summary():
    overview = [market_data_service.get_quote(symbol) for symbol in OVERVIEW_SYMBOLS]
    tracked = [market_data_service.get_quote(symbol) for symbol in TRACKED_SYMBOLS]
    movers = sorted(
        tracked,
        key=lambda item: item["change_percent"] if item["change_percent"] is not None else -999,
        reverse=True,
    )[:5]
    today = date.today()
    backtest_start = today - timedelta(days=365 * 2)
    try:
        sample = backtest_service.run(
            "0050.TW",
            backtest_start,
            today,
            1_000_000,
            "sma_cross",
            {"short_window": 5, "long_window": 20},
        )
        backtest_summary = {
            "symbol": sample["symbol"],
            "strategy": sample["strategy"],
            "final_value": sample["final_value"],
            "total_return": sample["total_return"],
            "max_drawdown": sample["max_drawdown"],
            "trade_count": sample["trade_count"],
        }
    except Exception:
        backtest_summary = {
            "symbol": "0050.TW",
            "strategy": "sma_cross",
            "final_value": None,
            "total_return": None,
            "max_drawdown": None,
            "trade_count": 0,
        }

    return {
        "overview": overview,
        "movers": movers,
        "recent": tracked[:4],
        "backtest_summary": backtest_summary,
    }

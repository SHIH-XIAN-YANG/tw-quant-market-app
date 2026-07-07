from datetime import date

from app.providers.mock_data import MockDataProvider
from app.services.backtest_service import BacktestService
from app.services.market_data_service import MarketDataService


def test_sma_cross_backtest_returns_metrics():
    market_service = MarketDataService(primary_provider=MockDataProvider(), fallback_provider=MockDataProvider())
    service = BacktestService(market_data_service=market_service)

    result = service.run(
        "0050.TW",
        date(2022, 1, 1),
        date(2024, 12, 31),
        1_000_000,
        "sma_cross",
        {"short_window": 5, "long_window": 20},
    )

    assert result["symbol"] == "0050.TW"
    assert result["final_value"] > 0
    assert len(result["equity_curve"]) > 100
    assert "total_return" in result

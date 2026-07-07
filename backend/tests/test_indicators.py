from app.providers.mock_data import MockDataProvider
from app.services.indicator_service import IndicatorService


def test_indicator_lengths_match_ohlcv_rows():
    df = MockDataProvider().get_ohlcv("2330.TW", "2024-01-01", "2024-06-30")
    indicators = IndicatorService().calculate(df)

    assert len(df) > 60
    assert len(indicators["sma5"]) == len(df)
    assert len(indicators["macd"]) == len(df)
    assert len(indicators["rsi14"]) == len(df)

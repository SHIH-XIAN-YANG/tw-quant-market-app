export interface OHLCVPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OHLCVResponse {
  symbol: string;
  data: OHLCVPoint[];
}

export interface IndicatorResponse {
  symbol: string;
  dates: string[];
  indicators: Record<string, Array<number | null>>;
}

export interface Quote {
  symbol: string;
  name: string;
  latest_date: string | null;
  latest_price: number | null;
  previous_close: number | null;
  change: number | null;
  change_percent: number | null;
  volume: number | null;
}

export interface WatchlistResponse {
  items: Quote[];
}

export type StrategyType = "sma_cross" | "rsi";

export interface BacktestRequest {
  symbol: string;
  start: string;
  end: string;
  initial_cash: number;
  strategy: StrategyType;
  params: Record<string, number>;
}

export interface EquityPoint {
  date: string;
  equity: number;
  cash: number;
  shares: number;
  close: number;
}

export interface Trade {
  date: string;
  side: "BUY" | "SELL";
  price: number;
  shares: number;
  cash_after: number;
  equity_after: number;
  reason: string;
  pnl: number | null;
  return_percent: number | null;
}

export interface BacktestResult {
  symbol: string;
  strategy: StrategyType;
  initial_cash: number;
  final_value: number;
  total_return: number;
  annualized_return: number;
  max_drawdown: number;
  win_rate: number;
  trade_count: number;
  equity_curve: EquityPoint[];
  trades: Trade[];
  assumptions: string[];
}

export interface MarketSummary {
  overview: Quote[];
  movers: Quote[];
  recent: Quote[];
  backtest_summary: {
    symbol: string;
    strategy: string;
    final_value: number | null;
    total_return: number | null;
    max_drawdown: number | null;
    trade_count: number;
  };
}

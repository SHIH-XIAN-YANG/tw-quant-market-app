import { Play } from "lucide-react";
import { FormEvent, useState } from "react";

import { api } from "../api/client";
import { EquityChart } from "../charts/EquityChart";
import { StockChart } from "../charts/StockChart";
import { LoadingState } from "../components/LoadingState";
import { MetricCard } from "../components/MetricCard";
import type { BacktestResult, IndicatorResponse, OHLCVPoint, StrategyType } from "../types";
import { formatCurrency, formatPercent, todayIso, yearsAgoIso } from "../utils/format";

export default function Backtest() {
  const [symbol, setSymbol] = useState("2330.TW");
  const [start, setStart] = useState(yearsAgoIso(4));
  const [end, setEnd] = useState(todayIso());
  const [initialCash, setInitialCash] = useState(1_000_000);
  const [strategy, setStrategy] = useState<StrategyType>("sma_cross");
  const [shortWindow, setShortWindow] = useState(5);
  const [longWindow, setLongWindow] = useState(20);
  const [rsiLower, setRsiLower] = useState(30);
  const [rsiUpper, setRsiUpper] = useState(70);
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [ohlcv, setOhlcv] = useState<OHLCVPoint[]>([]);
  const [indicators, setIndicators] = useState<IndicatorResponse["indicators"] | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const normalized = symbol.trim().toUpperCase();
      const params: Record<string, number> =
        strategy === "sma_cross"
          ? { short_window: shortWindow, long_window: longWindow }
          : { lower: rsiLower, upper: rsiUpper };

      const backtest = await api.runBacktest({
        symbol: normalized,
        start,
        end,
        initial_cash: initialCash,
        strategy,
        params,
      });
      const [priceData, indicatorData] = await Promise.all([
        api.getOhlcv(normalized, start, end),
        api.getIndicators(normalized, start, end),
      ]);
      setResult(backtest);
      setOhlcv(priceData.data);
      setIndicators(indicatorData.indicators);
    } catch (err) {
      setError(err instanceof Error ? err.message : "回測失敗");
    } finally {
      setLoading(false);
    }
  }

  const chartIndicators = strategy === "sma_cross" ? ["sma5", "sma20"] : ["rsi14"];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brass">Backtest Lab</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink">策略回測</h1>
      </div>

      <section className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <form onSubmit={run} className="space-y-4 rounded-lg border border-line bg-panel p-4 shadow-soft">
          <label className="block text-sm font-medium">
            股票代號
            <input
              value={symbol}
              onChange={(event) => setSymbol(event.target.value)}
              className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium">
              起始日
              <input
                type="date"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
              />
            </label>
            <label className="block text-sm font-medium">
              結束日
              <input
                type="date"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
              />
            </label>
          </div>
          <label className="block text-sm font-medium">
            初始資金
            <input
              type="number"
              min={1}
              value={initialCash}
              onChange={(event) => setInitialCash(Number(event.target.value))}
              className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
            />
          </label>
          <label className="block text-sm font-medium">
            策略類型
            <select
              value={strategy}
              onChange={(event) => setStrategy(event.target.value as StrategyType)}
              className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
            >
              <option value="sma_cross">均線交叉策略</option>
              <option value="rsi">RSI 策略</option>
            </select>
          </label>

          {strategy === "sma_cross" ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">
                短均線
                <input
                  type="number"
                  min={2}
                  value={shortWindow}
                  onChange={(event) => setShortWindow(Number(event.target.value))}
                  className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
                />
              </label>
              <label className="block text-sm font-medium">
                長均線
                <input
                  type="number"
                  min={3}
                  value={longWindow}
                  onChange={(event) => setLongWindow(Number(event.target.value))}
                  className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
                />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">
                買進門檻
                <input
                  type="number"
                  value={rsiLower}
                  onChange={(event) => setRsiLower(Number(event.target.value))}
                  className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
                />
              </label>
              <label className="block text-sm font-medium">
                賣出門檻
                <input
                  type="number"
                  value={rsiUpper}
                  onChange={(event) => setRsiUpper(Number(event.target.value))}
                  className="mt-2 h-10 w-full rounded-lg border border-line bg-white px-3 outline-none focus:border-brass focus:ring-2 focus:ring-brass/20"
                />
              </label>
            </div>
          )}

          <button
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            執行回測
          </button>
        </form>

        <div className="space-y-4">
          {loading ? <LoadingState label="回測計算中" /> : null}
          {error ? <div className="rounded-lg border border-loss/30 bg-loss/10 p-4 text-sm text-loss">{error}</div> : null}
          {result ? (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <MetricCard label="初始資金" value={formatCurrency(result.initial_cash)} />
                <MetricCard label="最終資金" value={formatCurrency(result.final_value)} tone="teal" />
                <MetricCard label="總報酬率" value={formatPercent(result.total_return)} tone={result.total_return >= 0 ? "gain" : "loss"} />
                <MetricCard label="年化報酬率" value={formatPercent(result.annualized_return)} tone={result.annualized_return >= 0 ? "gain" : "loss"} />
                <MetricCard label="最大回撤" value={formatPercent(result.max_drawdown)} tone="loss" />
                <MetricCard label="勝率 / 交易數" value={`${formatPercent(result.win_rate)} / ${result.trade_count}`} tone="brass" />
              </div>
              <EquityChart data={result.equity_curve} />
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-line bg-panel p-8 text-sm text-stone-500">
              選擇股票、日期與策略後即可產生回測結果、資產曲線與交易紀錄。
            </div>
          )}
        </div>
      </section>

      {result && ohlcv.length ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">買賣點與 K 線</h2>
          <StockChart data={ohlcv} indicators={indicators} selectedIndicators={chartIndicators} trades={result.trades} />
        </section>
      ) : null}

      {result ? (
        <section className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
          <div className="rounded-lg border border-line bg-panel p-4 shadow-soft">
            <h2 className="text-lg font-semibold">回測假設</h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-stone-600">
              {result.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="overflow-x-auto rounded-lg border border-line bg-panel shadow-soft">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-stone-100 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Side</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Shares</th>
                  <th className="px-4 py-3">Cash After</th>
                  <th className="px-4 py-3">PnL</th>
                </tr>
              </thead>
              <tbody>
                {result.trades.map((trade, index) => (
                  <tr key={`${trade.date}-${trade.side}-${index}`} className="border-t border-line">
                    <td className="px-4 py-3">{trade.date}</td>
                    <td className="px-4 py-3 font-semibold">{trade.side}</td>
                    <td className="px-4 py-3">{formatCurrency(trade.price)}</td>
                    <td className="px-4 py-3">{trade.shares.toFixed(4)}</td>
                    <td className="px-4 py-3">{formatCurrency(trade.cash_after)}</td>
                    <td className="px-4 py-3">{trade.pnl === null ? "-" : formatCurrency(trade.pnl)}</td>
                  </tr>
                ))}
                {!result.trades.length ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-stone-500" colSpan={6}>
                      此期間沒有交易訊號
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}

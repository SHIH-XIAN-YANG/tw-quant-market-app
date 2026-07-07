import clsx from "clsx";
import { Plus, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { api } from "../api/client";
import { StockChart } from "../charts/StockChart";
import { LoadingState } from "../components/LoadingState";
import { MetricCard } from "../components/MetricCard";
import type { IndicatorResponse, OHLCVPoint } from "../types";
import { formatCompact, formatCurrency, formatPercent, rememberStock, todayIso, toneClass, yearsAgoIso } from "../utils/format";

const indicatorOptions = [
  { key: "sma5", label: "SMA 5" },
  { key: "sma20", label: "SMA 20" },
  { key: "sma60", label: "SMA 60" },
  { key: "ema12", label: "EMA 12" },
  { key: "ema26", label: "EMA 26" },
  { key: "bb_upper", label: "BB Upper" },
  { key: "bb_middle", label: "BB Mid" },
  { key: "bb_lower", label: "BB Lower" },
  { key: "macd", label: "MACD" },
  { key: "rsi14", label: "RSI 14" },
];

export default function StockDetail() {
  const { symbol = "2330.TW" } = useParams();
  const normalizedSymbol = decodeURIComponent(symbol).toUpperCase();
  const [ohlcv, setOhlcv] = useState<OHLCVPoint[]>([]);
  const [indicators, setIndicators] = useState<IndicatorResponse["indicators"] | undefined>();
  const [selectedIndicators, setSelectedIndicators] = useState(["sma5", "sma20", "sma60", "macd"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const start = yearsAgoIso(1);
        const end = todayIso();
        const [ohlcvResponse, indicatorResponse] = await Promise.all([
          api.getOhlcv(normalizedSymbol, start, end),
          api.getIndicators(normalizedSymbol, start, end),
        ]);
        if (!mounted) return;
        setOhlcv(ohlcvResponse.data);
        setIndicators(indicatorResponse.indicators);
        rememberStock(normalizedSymbol);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Stock load failed");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [normalizedSymbol]);

  const summary = useMemo(() => {
    if (!ohlcv.length) return null;
    const latest = ohlcv[ohlcv.length - 1];
    const previous = ohlcv[ohlcv.length - 2] ?? latest;
    const change = latest.close - previous.close;
    const changePercent = previous.close ? change / previous.close : 0;
    return { latest, previous, change, changePercent };
  }, [ohlcv]);

  async function addToWatchlist() {
    try {
      await api.addWatchlist(normalizedSymbol);
      setNotice(`${normalizedSymbol} 已加入自選股`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "加入自選股失敗");
    }
  }

  function toggleIndicator(key: string) {
    setSelectedIndicators((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }

  if (loading) return <LoadingState label="載入個股資料" />;
  if (error) return <div className="rounded-lg border border-loss/30 bg-loss/10 p-4 text-loss">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-medium text-brass">Stock Detail</p>
          <h1 className="mt-1 text-3xl font-semibold text-ink">{normalizedSymbol}</h1>
          <p className="mt-1 text-sm text-stone-500">資料來源優先使用 yfinance，失敗時自動切換 mock data。</p>
        </div>
        <button
          onClick={addToWatchlist}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-stone-700"
        >
          <Plus className="h-4 w-4" />
          加入自選
        </button>
      </div>

      {notice ? <div className="rounded-lg border border-teal/30 bg-teal/10 px-4 py-3 text-sm text-teal">{notice}</div> : null}

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard label="最新收盤" value={formatCurrency(summary?.latest.close)} tone="neutral" />
        <MetricCard
          label="漲跌幅"
          value={formatPercent(summary?.changePercent)}
          meta={formatCurrency(summary?.change)}
          tone={(summary?.changePercent ?? 0) >= 0 ? "gain" : "loss"}
        />
        <MetricCard label="成交量" value={formatCompact(summary?.latest.volume)} tone="teal" />
        <MetricCard label="交易日" value={summary?.latest.date ?? "-"} tone="brass" />
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-lg font-semibold">K 線、成交量與技術指標</h2>
          <div className="flex flex-wrap gap-2">
            {indicatorOptions.map((option) => (
              <button
                key={option.key}
                onClick={() => toggleIndicator(option.key)}
                className={clsx(
                  "h-9 rounded-lg border px-3 text-xs font-medium transition",
                  selectedIndicators.includes(option.key)
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-panel text-stone-600 hover:border-brass",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <StockChart data={ohlcv} indicators={indicators} selectedIndicators={selectedIndicators} />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-line bg-panel p-4 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <RefreshCw className="h-4 w-4 text-teal" />
            資料狀態
          </div>
          <p className="mt-2 text-sm leading-6 text-stone-500">
            最新資料日期為 {summary?.latest.date ?? "-"}，若外部資料源暫不可用，後端會回傳可重現的 mock data 以維持開發與展示流程。
          </p>
        </div>
        <div className="rounded-lg border border-line bg-panel p-4 shadow-soft md:col-span-2">
          <div className="text-sm font-semibold">近一日變動</div>
          <div className={`mt-3 text-3xl font-semibold ${toneClass(summary?.changePercent)}`}>
            {formatCurrency(summary?.change)} · {formatPercent(summary?.changePercent)}
          </div>
        </div>
      </section>
    </div>
  );
}

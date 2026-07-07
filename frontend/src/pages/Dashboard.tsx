import { ArrowRight, BarChart3, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api/client";
import { LoadingState } from "../components/LoadingState";
import { MetricCard } from "../components/MetricCard";
import type { MarketSummary, Quote, WatchlistResponse } from "../types";
import { formatCompact, formatCurrency, formatPercent, getRecentStocks, toneClass } from "../utils/format";

export default function Dashboard() {
  const [summary, setSummary] = useState<MarketSummary | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistResponse | null>(null);
  const [recentQuotes, setRecentQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const [summaryResult, watchlistResult] = await Promise.all([api.getMarketSummary(), api.getWatchlist()]);
        const recent = getRecentStocks().slice(0, 4);
        const quotes = await Promise.all(recent.map((symbol) => api.getQuote(symbol)));
        if (!mounted) return;
        setSummary(summaryResult);
        setWatchlist(watchlistResult);
        setRecentQuotes(quotes);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Dashboard load failed");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <LoadingState label="載入市場資料" />;
  if (error) return <div className="rounded-lg border border-loss/30 bg-loss/10 p-4 text-loss">{error}</div>;

  const backtest = summary?.backtest_summary;

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-brass">Taiwan Market Research</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink">Dashboard</h1>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {summary?.overview.map((quote) => (
          <MetricCard
            key={quote.symbol}
            label={quote.symbol}
            value={formatCurrency(quote.latest_price)}
            meta={`${formatPercent(quote.change_percent)} · Vol ${formatCompact(quote.volume)}`}
            tone={(quote.change_percent ?? 0) >= 0 ? "gain" : "loss"}
          />
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">自選股</h2>
            <Link to="/watchlist" className="flex items-center gap-1 text-sm font-medium text-teal">
              管理 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <QuoteTable quotes={watchlist?.items.slice(0, 6) ?? []} />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-brass" />
            <h2 className="text-lg font-semibold">今日漲跌幅排行</h2>
          </div>
          <div className="rounded-lg border border-line bg-panel shadow-soft">
            {summary?.movers.map((quote) => (
              <Link
                key={quote.symbol}
                to={`/stocks/${quote.symbol}`}
                className="flex items-center justify-between border-b border-line px-4 py-3 last:border-b-0 hover:bg-stone-50"
              >
                <div>
                  <div className="font-medium">{quote.symbol}</div>
                  <div className="text-xs text-stone-500">{quote.latest_date}</div>
                </div>
                <div className={`text-right font-semibold ${toneClass(quote.change_percent)}`}>
                  {formatPercent(quote.change_percent)}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">最近查看</h2>
          <QuoteTable quotes={recentQuotes.length ? recentQuotes : summary?.recent ?? []} />
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-teal" />
            <h2 className="text-lg font-semibold">策略回測摘要</h2>
          </div>
          <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <div className="text-sm text-stone-500">{backtest?.symbol} · SMA Cross</div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <DashboardStat label="Final Value" value={formatCurrency(backtest?.final_value)} tone="text-teal" />
              <DashboardStat
                label="Total Return"
                value={formatPercent(backtest?.total_return)}
                tone={(backtest?.total_return ?? 0) >= 0 ? "text-gain" : "text-loss"}
              />
              <DashboardStat label="Max Drawdown" value={formatPercent(backtest?.max_drawdown)} tone="text-loss" />
              <DashboardStat label="Trades" value={`${backtest?.trade_count ?? 0}`} tone="text-brass" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function QuoteTable({ quotes }: { quotes: Quote[] }) {
  if (!quotes.length) {
    return <div className="rounded-lg border border-dashed border-line bg-panel p-5 text-sm text-stone-500">尚無資料</div>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-panel shadow-soft">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-stone-100 text-xs uppercase text-stone-500">
          <tr>
            <th className="px-4 py-3">Symbol</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Change</th>
            <th className="px-4 py-3">Volume</th>
          </tr>
        </thead>
        <tbody>
          {quotes.map((quote) => (
            <tr key={quote.symbol} className="border-t border-line hover:bg-stone-50">
              <td className="px-4 py-3 font-medium">
                <Link to={`/stocks/${quote.symbol}`}>{quote.symbol}</Link>
              </td>
              <td className="px-4 py-3">{formatCurrency(quote.latest_price)}</td>
              <td className={`px-4 py-3 font-semibold ${toneClass(quote.change_percent)}`}>
                {formatPercent(quote.change_percent)}
              </td>
              <td className="px-4 py-3">{formatCompact(quote.volume)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DashboardStat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div>
      <div className="text-xs font-medium uppercase tracking-[0.08em] text-stone-500">{label}</div>
      <div className={`mt-1 text-xl font-semibold ${tone}`}>{value}</div>
    </div>
  );
}

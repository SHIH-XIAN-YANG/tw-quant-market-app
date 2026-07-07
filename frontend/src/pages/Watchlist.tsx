import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api/client";
import { LoadingState } from "../components/LoadingState";
import type { Quote } from "../types";
import { formatCompact, formatCurrency, formatPercent, toneClass } from "../utils/format";

export default function Watchlist() {
  const [items, setItems] = useState<Quote[]>([]);
  const [symbol, setSymbol] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await api.getWatchlist();
    setItems(response.items);
  }

  useEffect(() => {
    load()
      .catch((err) => setError(err instanceof Error ? err.message : "Watchlist load failed"))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) return;
    try {
      const quote = await api.addWatchlist(normalized);
      setItems((current) => [quote, ...current.filter((item) => item.symbol !== quote.symbol)]);
      setSymbol("");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "新增自選股失敗");
    }
  }

  async function handleDelete(symbolToDelete: string) {
    try {
      await api.deleteWatchlist(symbolToDelete);
      setItems((current) => current.filter((item) => item.symbol !== symbolToDelete));
    } catch (err) {
      setError(err instanceof Error ? err.message : "刪除自選股失敗");
    }
  }

  if (loading) return <LoadingState label="載入自選股" />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brass">Watchlist</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink">自選股</h1>
      </div>

      <form onSubmit={handleAdd} className="flex max-w-xl gap-3">
        <input
          value={symbol}
          onChange={(event) => setSymbol(event.target.value)}
          placeholder="2330.TW"
          className="h-11 flex-1 rounded-lg border border-line bg-panel px-3 text-sm outline-none transition focus:border-brass focus:ring-2 focus:ring-brass/20"
        />
        <button className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-stone-700">
          <Plus className="h-4 w-4" />
          新增
        </button>
      </form>

      {error ? <div className="rounded-lg border border-loss/30 bg-loss/10 p-4 text-sm text-loss">{error}</div> : null}

      <div className="overflow-x-auto rounded-lg border border-line bg-panel shadow-soft">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-stone-100 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Symbol</th>
              <th className="px-4 py-3">Latest</th>
              <th className="px-4 py-3">Change</th>
              <th className="px-4 py-3">Volume</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.symbol} className="border-t border-line hover:bg-stone-50">
                <td className="px-4 py-3 font-semibold">{item.symbol}</td>
                <td className="px-4 py-3">{formatCurrency(item.latest_price)}</td>
                <td className={`px-4 py-3 font-semibold ${toneClass(item.change_percent)}`}>
                  {formatPercent(item.change_percent)}
                </td>
                <td className="px-4 py-3">{formatCompact(item.volume)}</td>
                <td className="px-4 py-3 text-stone-500">{item.latest_date ?? "-"}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      to={`/stocks/${item.symbol}`}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-line text-stone-600 hover:border-teal hover:text-teal"
                      title="開啟個股頁"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(item.symbol)}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-line text-stone-600 hover:border-loss hover:text-loss"
                      title="刪除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!items.length ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                  尚未加入自選股
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

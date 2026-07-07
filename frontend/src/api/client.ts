import type {
  BacktestRequest,
  BacktestResult,
  IndicatorResponse,
  MarketSummary,
  OHLCVResponse,
  Quote,
  WatchlistResponse,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload.detail ?? "API request failed";
    throw new Error(message);
  }

  return payload as T;
}

function rangeQuery(start?: string, end?: string): string {
  const params = new URLSearchParams();
  if (start) params.set("start", start);
  if (end) params.set("end", end);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const api = {
  getOhlcv(symbol: string, start?: string, end?: string) {
    return request<OHLCVResponse>(`/stocks/${encodeURIComponent(symbol)}/ohlcv${rangeQuery(start, end)}`);
  },
  getIndicators(symbol: string, start?: string, end?: string) {
    return request<IndicatorResponse>(`/stocks/${encodeURIComponent(symbol)}/indicators${rangeQuery(start, end)}`);
  },
  getQuote(symbol: string) {
    return request<Quote>(`/stocks/${encodeURIComponent(symbol)}/quote`);
  },
  getWatchlist() {
    return request<WatchlistResponse>("/watchlist");
  },
  addWatchlist(symbol: string) {
    return request<Quote>("/watchlist", {
      method: "POST",
      body: JSON.stringify({ symbol }),
    });
  },
  deleteWatchlist(symbol: string) {
    return request<void>(`/watchlist/${encodeURIComponent(symbol)}`, { method: "DELETE" });
  },
  runBacktest(payload: BacktestRequest) {
    return request<BacktestResult>("/backtest", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getMarketSummary() {
    return request<MarketSummary>("/market/summary");
  },
};

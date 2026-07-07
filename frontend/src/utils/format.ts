export function formatCurrency(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return new Intl.NumberFormat("zh-TW", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return `${(value * 100).toFixed(digits)}%`;
}

export function toneClass(value: number | null | undefined): string {
  if (value === null || value === undefined) return "text-stone-500";
  if (value > 0) return "text-gain";
  if (value < 0) return "text-loss";
  return "text-stone-600";
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function yearsAgoIso(years: number): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  return date.toISOString().slice(0, 10);
}

export function rememberStock(symbol: string): void {
  const normalized = symbol.trim().toUpperCase();
  if (!normalized) return;
  const existing = JSON.parse(localStorage.getItem("recentStocks") ?? "[]") as string[];
  const next = [normalized, ...existing.filter((item) => item !== normalized)].slice(0, 8);
  localStorage.setItem("recentStocks", JSON.stringify(next));
}

export function getRecentStocks(): string[] {
  return JSON.parse(localStorage.getItem("recentStocks") ?? "[]") as string[];
}

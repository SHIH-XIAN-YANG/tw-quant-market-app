import clsx from "clsx";
import { BarChart3, LayoutDashboard, LineChart, Search, Settings, Star } from "lucide-react";
import { FormEvent, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { RiskNotice } from "./RiskNotice";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/watchlist", label: "Watchlist", icon: Star },
  { to: "/stocks/2330.TW", label: "Stocks", icon: LineChart },
  { to: "/backtest", label: "Backtest", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Layout() {
  const [symbol, setSymbol] = useState("");
  const navigate = useNavigate();

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) return;
    navigate(`/stocks/${encodeURIComponent(normalized)}`);
    setSymbol("");
  }

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-line bg-ink text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col p-4">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-brass text-base font-bold text-white">TW</div>
            <div>
              <div className="text-sm font-semibold">台股量化看盤</div>
              <div className="text-xs text-stone-300">Market Research MVP</div>
            </div>
          </div>
          <nav className="mt-5 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    clsx(
                      "flex min-w-fit items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                      isActive ? "bg-white text-ink" : "text-stone-300 hover:bg-white/10 hover:text-white",
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
          <div className="mt-auto hidden pt-6 text-xs leading-5 text-stone-400 lg:block">
            No broker API, no trading keys, no order execution.
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur lg:px-7">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-6xl items-center gap-3">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                value={symbol}
                onChange={(event) => setSymbol(event.target.value)}
                placeholder="輸入股票代號，例如 2330.TW、6488.TWO、0050.TW"
                className="h-11 w-full rounded-lg border border-line bg-panel pl-10 pr-3 text-sm outline-none transition focus:border-brass focus:ring-2 focus:ring-brass/20"
              />
            </label>
            <button className="h-11 rounded-lg bg-ink px-4 text-sm font-medium text-white transition hover:bg-stone-700">
              Search
            </button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-7">
          <Outlet />
        </main>
        <footer className="mx-auto w-full max-w-6xl px-4 pb-6 lg:px-7">
          <RiskNotice />
        </footer>
      </div>
    </div>
  );
}

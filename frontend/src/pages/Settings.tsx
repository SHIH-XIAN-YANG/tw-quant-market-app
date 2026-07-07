import { Database, ShieldAlert, SlidersHorizontal } from "lucide-react";

export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brass">Settings</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink">系統設定</h1>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <Database className="h-5 w-5 text-teal" />
          <h2 className="mt-3 font-semibold">資料來源</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            後端以 MarketDataProvider 抽象層管理資料來源，目前優先使用 Yahoo Finance，失敗時回退至 MockDataProvider。
          </p>
        </div>
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <SlidersHorizontal className="h-5 w-5 text-brass" />
          <h2 className="mt-3 font-semibold">擴充方向</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            服務層已拆分 market data、indicator、backtest 與 watchlist，後續可加入即時資料源或更多策略。
          </p>
        </div>
        <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
          <ShieldAlert className="h-5 w-5 text-loss" />
          <h2 className="mt-3 font-semibold">風險提示</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            本系統僅供看盤、資料分析與策略回測用途，不構成任何投資建議。歷史回測結果不代表未來績效。本系統目前不提供下單、自動交易或任何券商串接功能。
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-panel p-5 shadow-soft">
        <h2 className="font-semibold">API Base URL</h2>
        <p className="mt-2 text-sm text-stone-600">
          前端預設連線至 <code className="rounded bg-stone-100 px-1 py-0.5">http://127.0.0.1:8000/api</code>，可用
          <code className="ml-1 rounded bg-stone-100 px-1 py-0.5">VITE_API_BASE_URL</code> 調整。
        </p>
      </section>
    </div>
  );
}

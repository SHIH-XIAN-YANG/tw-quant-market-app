import { Navigate, Route, Routes } from "react-router-dom";

import { Layout } from "./components/Layout";
import Backtest from "./pages/Backtest";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import StockDetail from "./pages/StockDetail";
import Watchlist from "./pages/Watchlist";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="/watchlist" element={<Watchlist />} />
        <Route path="/stocks" element={<Navigate to="/stocks/2330.TW" replace />} />
        <Route path="/stocks/:symbol" element={<StockDetail />} />
        <Route path="/backtest" element={<Backtest />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

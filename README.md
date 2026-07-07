# 台股看盤與量化交易分析 Web App

本專案是一個可在本機瀏覽器使用的 MVP，支援台股看盤、K 線與成交量、技術指標、自選股、策略回測與視覺化。系統刻意不包含下單、券商 API、實盤交易或自動交易功能。

GitHub Repository: `git@github.com:SHIH-XIAN-YANG/tw-quant-market-app.git`

## 功能摘要

- 台股、上櫃股票與 ETF 日 K 資料查詢，例如 `2330.TW`、`6488.TWO`、`0050.TW`
- K 線圖、成交量圖、技術指標與買賣點標記
- SMA、EMA、MACD、RSI、Bollinger Bands 指標計算
- SQLite 後端自選股儲存
- 均線交叉策略與 RSI 策略回測
- 回測績效指標、資產曲線與交易紀錄
- 資料來源抽象層，支援 yfinance 與 mock fallback

## 專案目錄

```text
tw-quant-market-app/
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── providers/
│   │   └── services/
│   └── tests/
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── api/
        ├── charts/
        ├── components/
        ├── pages/
        ├── types/
        └── utils/
```

## 環境需求

- Python 3.9+
- Node.js 18+
- npm 9+

建議使用 Python virtual environment，避免與系統或 Anaconda 既有套件互相影響。

## Backend 啟動

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

預設 API：`http://127.0.0.1:8000`

API 文件：

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## Frontend 啟動

```bash
cd frontend
npm install
npm run dev
```

預設網址：`http://127.0.0.1:5173`

如果 backend 不在預設位置，可設定：

```bash
set VITE_API_BASE_URL=http://127.0.0.1:8000/api
npm run dev
```

## 一鍵開發流程

請分別開兩個 terminal：

```bash
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload
```

```bash
cd frontend
npm run dev
```

## 測試方式

Backend：

```bash
cd backend
pytest
```

Frontend：

```bash
cd frontend
npm run build
```

本次驗證：

- `python -m pytest`：通過
- `npm run build`：通過
- `GET /health`：回傳 `{"status": "ok"}`
- `GET /api/stocks/2330.TW/ohlcv?...`：可回傳 OHLCV 資料

## API 摘要

- `GET /api/stocks/{symbol}/ohlcv?start=YYYY-MM-DD&end=YYYY-MM-DD`
- `GET /api/stocks/{symbol}/indicators?start=YYYY-MM-DD&end=YYYY-MM-DD`
- `GET /api/stocks/{symbol}/quote`
- `GET /api/watchlist`
- `POST /api/watchlist`
- `DELETE /api/watchlist/{symbol}`
- `POST /api/backtest`
- `GET /api/market/summary`

## 資料來源設計

後端透過 `MarketDataProvider` 抽象層取得市場資料：

```text
MarketDataProvider
├── YahooFinanceProvider
└── MockDataProvider
```

服務層會優先使用 yfinance。若外部資料來源失敗或沒有回傳資料，會自動改用可重現的 mock data，讓前端與回測流程仍可正常展示。

## 已完成

- FastAPI backend 專案與清楚分層架構
- `MarketDataProvider` 抽象層
- `YahooFinanceProvider` 與 `MockDataProvider`
- OHLCV API
- SMA 5、SMA 20、SMA 60、EMA 12、EMA 26、MACD、RSI 14、Bollinger Bands
- SQLite 自選股 API
- 均線交叉策略與 RSI 策略回測
- 資產曲線、交易紀錄、勝率、最大回撤、年化報酬等回測指標
- React + TypeScript + Vite frontend
- Dashboard、個股看盤、自選股、回測、設定頁
- ECharts K 線、成交量、技術指標、資產曲線與買賣點標記
- 前端風險提示

## 尚未完成

- 即時報價串流
- 更完整的股票名稱與產業分類資料
- 更多策略、策略組合與參數最佳化
- 權息、交易成本、滑價與台股交易制度細節的精準建模
- 使用者登入與多使用者自選股
- 券商 API、下單、實盤交易或自動交易

## 安全邊界

- 不包含任何券商 API 串接
- 不包含任何下單功能
- 不包含自動交易排程
- 不需要也不應加入真實交易憑證、帳號、密碼或 API key

## 回測假設

- 使用日 K 收盤價產生訊號並以同日收盤價成交
- 不考慮滑價
- 手續費與交易稅目前預設為 0，服務層保留 `fee_rate` 與 `tax_rate` 參數
- 不使用槓桿
- 不放空
- 每次全倉買入或賣出

## 風險提示

本系統僅供看盤、資料分析與策略回測用途，不構成任何投資建議。歷史回測結果不代表未來績效。本系統目前不提供下單、自動交易或任何券商串接功能。

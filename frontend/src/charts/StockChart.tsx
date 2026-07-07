import type { EChartsOption } from "echarts";
import ReactECharts from "echarts-for-react";

import type { IndicatorResponse, OHLCVPoint, Trade } from "../types";

interface StockChartProps {
  data: OHLCVPoint[];
  indicators?: IndicatorResponse["indicators"];
  selectedIndicators?: string[];
  trades?: Trade[];
  height?: number;
}

const indicatorColors: Record<string, string> = {
  sma5: "#b7791f",
  sma20: "#0f766e",
  sma60: "#7c3aed",
  ema12: "#2563eb",
  ema26: "#9333ea",
  bb_upper: "#64748b",
  bb_middle: "#94a3b8",
  bb_lower: "#64748b",
  macd: "#0f766e",
  macd_signal: "#b7791f",
  rsi14: "#c2410c",
};

const overlayIndicators = ["sma5", "sma20", "sma60", "ema12", "ema26", "bb_upper", "bb_middle", "bb_lower"];

export function StockChart({
  data,
  indicators,
  selectedIndicators = ["sma5", "sma20"],
  trades = [],
  height = 560,
}: StockChartProps) {
  const dates = data.map((point) => point.date);
  const candleData = data.map((point) => [point.open, point.close, point.low, point.high]);
  const volumeColors = data.map((point) => (point.close >= point.open ? "#15803d" : "#c2410c"));
  const buyData = trades.filter((trade) => trade.side === "BUY").map((trade) => [trade.date, trade.price]);
  const sellData = trades.filter((trade) => trade.side === "SELL").map((trade) => [trade.date, trade.price]);

  const series: any[] = [
    {
      name: "K 線",
      type: "candlestick",
      data: candleData,
      itemStyle: {
        color: "#15803d",
        color0: "#c2410c",
        borderColor: "#15803d",
        borderColor0: "#c2410c",
      },
    },
    {
      name: "成交量",
      type: "bar",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: data.map((point) => point.volume),
      itemStyle: {
        color: (params: { dataIndex: number }) => volumeColors[params.dataIndex],
      },
    },
    {
      name: "買進",
      type: "scatter",
      data: buyData,
      symbol: "triangle",
      symbolSize: 14,
      itemStyle: { color: "#15803d" },
    },
    {
      name: "賣出",
      type: "scatter",
      data: sellData,
      symbol: "triangle",
      symbolRotate: 180,
      symbolSize: 14,
      itemStyle: { color: "#c2410c" },
    },
  ];

  overlayIndicators.forEach((key) => {
    if (selectedIndicators.includes(key) && indicators?.[key]) {
      series.push({
        name: key.toUpperCase().replace("_", " "),
        type: "line",
        data: indicators[key],
        showSymbol: false,
        smooth: true,
        lineStyle: {
          width: key.startsWith("bb_") ? 1 : 1.5,
          type: key.startsWith("bb_") ? "dashed" : "solid",
          color: indicatorColors[key],
        },
      });
    }
  });

  if (selectedIndicators.includes("macd") && indicators?.macd) {
    series.push(
      {
        name: "MACD",
        type: "bar",
        xAxisIndex: 2,
        yAxisIndex: 2,
        data: indicators.macd,
        itemStyle: {
          color: (params: { value: number | null }) => ((params.value ?? 0) >= 0 ? "#15803d" : "#c2410c"),
        },
      },
      {
        name: "MACD Signal",
        type: "line",
        xAxisIndex: 2,
        yAxisIndex: 2,
        data: indicators.macd_signal,
        showSymbol: false,
        lineStyle: { color: indicatorColors.macd_signal, width: 1.5 },
      },
    );
  }

  if (selectedIndicators.includes("rsi14") && indicators?.rsi14) {
    series.push({
      name: "RSI 14",
      type: "line",
      xAxisIndex: 2,
      yAxisIndex: 2,
      data: indicators.rsi14,
      showSymbol: false,
      lineStyle: { color: indicatorColors.rsi14, width: 1.5 },
      markLine: {
        silent: true,
        symbol: "none",
        lineStyle: { color: "#a8a29e", type: "dashed" },
        data: [{ yAxis: 30 }, { yAxis: 70 }],
      },
    });
  }

  const option: EChartsOption = {
    animation: false,
    backgroundColor: "transparent",
    color: Object.values(indicatorColors),
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "cross" },
      confine: true,
    },
    legend: {
      top: 0,
      left: 8,
      itemWidth: 14,
      textStyle: { color: "#57534e" },
    },
    axisPointer: { link: [{ xAxisIndex: "all" }] },
    grid: [
      { left: 52, right: 24, top: 44, height: "48%" },
      { left: 52, right: 24, top: "62%", height: "14%" },
      { left: 52, right: 24, top: "80%", height: "15%" },
    ],
    xAxis: [
      { type: "category", data: dates, boundaryGap: false, axisLine: { lineStyle: { color: "#c8bfae" } } },
      {
        type: "category",
        data: dates,
        gridIndex: 1,
        boundaryGap: false,
        axisLabel: { show: false },
        axisLine: { lineStyle: { color: "#c8bfae" } },
      },
      {
        type: "category",
        data: dates,
        gridIndex: 2,
        boundaryGap: false,
        axisLine: { lineStyle: { color: "#c8bfae" } },
      },
    ],
    yAxis: [
      { scale: true, axisLine: { lineStyle: { color: "#c8bfae" } }, splitLine: { lineStyle: { color: "#ece6d8" } } },
      {
        scale: true,
        gridIndex: 1,
        axisLabel: { formatter: (value: number) => `${Math.round(value / 1000)}k` },
        splitLine: { lineStyle: { color: "#ece6d8" } },
      },
      { scale: true, gridIndex: 2, splitLine: { lineStyle: { color: "#ece6d8" } } },
    ],
    dataZoom: [
      { type: "inside", xAxisIndex: [0, 1, 2], start: 50, end: 100 },
      { type: "slider", xAxisIndex: [0, 1, 2], bottom: 6, height: 18, start: 50, end: 100 },
    ],
    series,
  };

  return (
    <div className="rounded-lg border border-line bg-panel p-3 shadow-soft">
      <ReactECharts option={option} style={{ height, width: "100%" }} notMerge lazyUpdate />
    </div>
  );
}

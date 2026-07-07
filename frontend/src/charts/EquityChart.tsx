import type { EChartsOption } from "echarts";
import ReactECharts from "echarts-for-react";

import type { EquityPoint } from "../types";

export function EquityChart({ data }: { data: EquityPoint[] }) {
  const option: EChartsOption = {
    animation: false,
    backgroundColor: "transparent",
    tooltip: { trigger: "axis", confine: true },
    grid: { left: 56, right: 24, top: 24, bottom: 34 },
    xAxis: {
      type: "category",
      data: data.map((point) => point.date),
      axisLine: { lineStyle: { color: "#c8bfae" } },
    },
    yAxis: {
      type: "value",
      scale: true,
      axisLine: { lineStyle: { color: "#c8bfae" } },
      splitLine: { lineStyle: { color: "#ece6d8" } },
    },
    series: [
      {
        name: "資產曲線",
        type: "line",
        data: data.map((point) => point.equity),
        showSymbol: false,
        smooth: true,
        lineStyle: { color: "#0f766e", width: 2 },
        areaStyle: { color: "rgba(15, 118, 110, 0.12)" },
      },
    ],
  };

  return (
    <div className="rounded-lg border border-line bg-panel p-3 shadow-soft">
      <ReactECharts option={option} style={{ height: 280, width: "100%" }} notMerge lazyUpdate />
    </div>
  );
}

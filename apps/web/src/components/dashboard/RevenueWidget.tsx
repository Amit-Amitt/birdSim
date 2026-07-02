"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { useRevenueMetrics } from "../../hooks/useAnalytics";

export function RevenueWidget() {
  const [days, setDays] = useState(7);
  const { data: revenueData, isLoading } = useRevenueMetrics(days);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  const totalRevenue = revenueData
    ? revenueData.reduce((acc: number, cur: any) => acc + cur.totalSalesCents, 0)
    : 0;

  // Render a responsive SVG Area Chart
  const renderChart = () => {
    if (!revenueData || revenueData.length === 0) return null;

    const maxVal = Math.max(...revenueData.map((d: any) => d.totalSalesCents), 100);
    const minVal = Math.min(...revenueData.map((d: any) => d.totalSalesCents), 0);
    const range = maxVal - minVal;

    const width = 500;
    const height = 150;
    const padding = 20;

    const points = revenueData.map((d: any, idx: number) => {
      const x = padding + (idx / (revenueData.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((d.totalSalesCents - minVal) / range) * (height - 2 * padding);
      return { x, y, label: d.date, value: d.totalSalesCents };
    });

    const pathD = points.reduce(
      (acc: string, curr: any, idx: number) =>
        idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`,
      ""
    );

    const fillD = points.length > 0
      ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
      : "";

    return (
      <div className="relative w-full pt-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#1e293b"
            strokeWidth="1"
          />
          <line
            x1={padding}
            y1={padding}
            x2={width - padding}
            y2={padding}
            stroke="#1e293b"
            strokeDasharray="4 4"
            strokeWidth="1"
          />

          {/* Area fill */}
          {fillD && <path d={fillD} fill="url(#revenueGrad)" />}

          {/* Line path */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="#a78bfa"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data points */}
          {points.map((p: any, idx: number) => (
            <g key={idx} className="group/dot cursor-pointer">
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="#8b5cf6"
                stroke="#1e1b4b"
                strokeWidth="2"
                className="transition-all duration-200 hover:r-6"
              />
              <title>{`${p.label}: ${formatCurrency(p.value)}`}</title>
            </g>
          ))}
        </svg>

        {/* X Axis Labels */}
        <div className="flex justify-between px-2 pt-2 text-[10px] text-slate-500">
          <span>{points[0]?.label}</span>
          <span>{points[Math.floor(points.length / 2)]?.label}</span>
          <span>{points[points.length - 1]?.label}</span>
        </div>
      </div>
    );
  };

  return (
    <Card className="border-slate-800 bg-slate-900/40 shadow-md backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="space-y-0.5">
          <CardTitle className="text-lg text-white">Revenue Performance</CardTitle>
          <CardDescription className="text-slate-400">
            eSIM purchase and top-up revenue volumes
          </CardDescription>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-slate-950/60 p-1 border border-slate-800">
          {[7, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                days === d
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-44 rounded bg-slate-800" />
            <div className="h-[120px] rounded bg-slate-800" />
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">
                {formatCurrency(totalRevenue)}
              </span>
              <span className="text-xs text-slate-400">total in period</span>
            </div>
            {renderChart()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RevenueWidget;

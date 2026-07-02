import React from "react";
import { Card, CardContent } from "@birdsim/ui";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  icon?: React.ReactNode;
  loading?: boolean;
}

export function MetricCard({ title, value, description, trend, icon, loading }: MetricCardProps) {
  return (
    <Card className="border-slate-800 bg-slate-900/40 shadow-md backdrop-blur-sm">
      <CardContent className="p-6">
        {loading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-24 rounded bg-slate-800" />
            <div className="h-8 w-32 rounded bg-slate-800" />
            <div className="h-3 w-40 rounded bg-slate-800" />
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {title}
              </span>
              <div className="text-3xl font-bold tracking-tight text-white">
                {value}
              </div>
              <div className="flex items-center gap-1.5 pt-1 text-xs">
                {trend && (
                  <span
                    className={`flex items-center gap-0.5 font-medium ${
                      trend.isPositive ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {trend.isPositive ? (
                      <ArrowUpIcon className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownIcon className="h-3.5 w-3.5" />
                    )}
                    {trend.value}%
                  </span>
                )}
                {description && <span className="text-slate-400">{description}</span>}
              </div>
            </div>
            {icon && (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-950/50 text-violet-400 shadow-inner">
                {icon}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default MetricCard;

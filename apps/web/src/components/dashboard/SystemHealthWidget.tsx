"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { useSystemHealth } from "../../hooks/useAnalytics";
import { Activity, Server, Database, Layers } from "lucide-react";

export function SystemHealthWidget() {
  const { data: health, isLoading } = useSystemHealth();

  const getStatusLight = (status: "CONNECTED" | "DISCONNECTED" | boolean) => {
    const isGood = status === "CONNECTED" || status === true;
    return (
      <span className={`inline-block h-2 w-2 rounded-full ${isGood ? "bg-emerald-500 shadow-emerald-500/50" : "bg-rose-500 shadow-rose-500/50"} shadow-sm`} />
    );
  };

  const getUtilizationColor = (val: number) => {
    if (val > 85) return "from-rose-500 to-red-600";
    if (val > 65) return "from-amber-500 to-orange-600";
    return "from-emerald-500 to-teal-500";
  };

  return (
    <Card className="border-slate-800 bg-slate-900/40 shadow-md backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="space-y-0.5">
          <CardTitle className="text-lg text-white">System Infrastructure Health</CardTitle>
          <CardDescription className="text-slate-400">
            Node runtime utilization and dependency states
          </CardDescription>
        </div>
        <Activity className="h-5 w-5 text-violet-400 animate-pulse" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 rounded bg-slate-800" />
              ))}
            </div>
            <div className="h-20 rounded bg-slate-800" />
          </div>
        ) : health ? (
          <div className="space-y-6">
            {/* System Utilization Meters */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { name: "CPU Load", value: health.system.cpuUsagePercentage },
                { name: "RAM Allocated", value: health.system.memoryUsagePercentage },
                { name: "Disk Egress", value: health.system.diskUsagePercentage },
              ].map((item) => (
                <div key={item.name} className="rounded-lg bg-slate-950/60 border border-slate-800/80 p-3 text-center space-y-1">
                  <div className="text-[10px] uppercase font-semibold text-slate-500">
                    {item.name}
                  </div>
                  <div className="text-xl font-bold text-white">
                    {item.value}%
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${getUtilizationColor(item.value)}`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Dependency Connection States */}
            <div className="space-y-3.5 border-t border-slate-800/50 pt-4">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Database className="h-4 w-4 text-slate-500" />
                  <span>PostgreSQL Pools</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">
                    {health.db.poolActiveConnections} / {health.db.poolActiveConnections + health.db.poolIdleConnections} conn
                  </span>
                  {getStatusLight(health.databaseStatus)}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Layers className="h-4 w-4 text-slate-500" />
                  <span>BullMQ Redis Queue</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">
                    Active: {health.queue.activeJobs} | Failed: {health.queue.failedJobs}
                  </span>
                  {getStatusLight(health.cacheStatus)}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Server className="h-4 w-4 text-slate-500" />
                  <span>API Engine Uptime</span>
                </div>
                <span className="font-semibold text-slate-400">
                  {Math.floor(health.system.uptimeSeconds / 3600)}h {Math.floor((health.system.uptimeSeconds % 3600) / 60)}m active
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-sm text-slate-500">Uptime stats offline</div>
        )}
      </CardContent>
    </Card>
  );
}

export default SystemHealthWidget;

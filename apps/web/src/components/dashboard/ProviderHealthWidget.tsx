"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { useProviderMetrics } from "../../hooks/useAnalytics";
import { Radio } from "lucide-react";

export function ProviderHealthWidget() {
  const { data: providers, isLoading } = useProviderMetrics();

  return (
    <Card className="border-slate-800 bg-slate-900/40 shadow-md backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="space-y-0.5">
          <CardTitle className="text-lg text-white">eSIM Carrier Service Levels</CardTitle>
          <CardDescription className="text-slate-400">
            Real-time API response and provisioning SLAs
          </CardDescription>
        </div>
        <Radio className="h-5 w-5 text-violet-400" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="animate-pulse space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 rounded bg-slate-800" />
            ))}
          </div>
        ) : providers && providers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="pb-2.5">Carrier Partner</th>
                  <th className="pb-2.5 text-center">API Latency</th>
                  <th className="pb-2.5 text-center">Success SLA</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {providers.map((p: any) => (
                  <tr key={p.provider} className="hover:bg-slate-900/10">
                    <td className="py-3 font-semibold text-white">
                      {p.provider}
                      <span className="block text-[10px] font-normal text-slate-500">
                        {p.totalRequests} API calls (24h)
                      </span>
                    </td>
                    <td className="py-3 text-center font-mono">
                      {p.avgLatencyMs}ms
                    </td>
                    <td className="py-3 text-center">
                      <span
                        className={`font-semibold ${
                          p.successRate >= 98
                            ? "text-emerald-400"
                            : p.successRate >= 90
                            ? "text-amber-400"
                            : "text-rose-400"
                        }`}
                      >
                        {p.successRate}%
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium border ${
                          p.status === "UP"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : "border-rose-500/20 bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            p.status === "UP" ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-6 text-center text-sm text-slate-500">No active carrier endpoints</div>
        )}
      </CardContent>
    </Card>
  );
}

export default ProviderHealthWidget;

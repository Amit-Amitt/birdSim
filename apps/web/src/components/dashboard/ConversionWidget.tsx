"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { useConversions } from "../../hooks/useAnalytics";
import { TrendingUp } from "lucide-react";

export function ConversionWidget() {
  const { data: funnelData, isLoading } = useConversions();

  const getStepLabel = (name: string) => {
    const labels: Record<string, string> = {
      plan_viewed: "1. View Plan",
      checkout_started: "2. Initiate Checkout",
      payment_completed: "3. Pay for eSIM",
      esim_provisioned: "4. eSIM Provisioned",
      esim_activated: "5. eSIM Activated",
    };
    return labels[name] || name;
  };

  return (
    <Card className="border-slate-800 bg-slate-900/40 shadow-md backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="space-y-0.5">
          <CardTitle className="text-lg text-white">Purchase Funnel</CardTitle>
          <CardDescription className="text-slate-400">
            Conversion drop-offs from discovery to activation
          </CardDescription>
        </div>
        <TrendingUp className="h-5 w-5 text-violet-400" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-3 w-32 rounded bg-slate-800" />
                <div className="h-5 w-full rounded bg-slate-800" />
              </div>
            ))}
          </div>
        ) : funnelData ? (
          <div className="space-y-4 pt-1">
            {funnelData.steps.map((step: any, idx: number) => (
              <div key={step.step} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-medium text-slate-300">
                    {getStepLabel(step.step)}
                  </span>
                  <div className="space-x-1.5">
                    <span className="font-bold text-white">{step.count}</span>
                    <span>({step.rateRelativeToBaseline}%)</span>
                  </div>
                </div>

                <div className="relative h-6 w-full overflow-hidden rounded-lg bg-slate-950/60 border border-slate-800">
                  {/* Progress bar fill */}
                  <div
                    className="h-full rounded-r-md bg-gradient-to-r from-violet-600/70 to-indigo-500/80 transition-all duration-500"
                    style={{ width: `${step.rateRelativeToBaseline}%` }}
                  />

                  {/* Step dropoff rate display inside bar */}
                  {idx > 0 && (
                    <div className="absolute inset-y-0 right-3 flex items-center text-[10px] font-semibold text-slate-400">
                      Step SLA: {step.rateRelativeToPrevious}%
                    </div>
                  )}
                </div>
              </div>
            ))}

            <div className="mt-6 rounded-xl border border-violet-500/10 bg-violet-500/5 p-4 text-center">
              <div className="text-xs text-slate-400">Overall Success Conversion Rate</div>
              <div className="text-2xl font-extrabold text-violet-300">
                {funnelData.overallConversionRate}%
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-sm text-slate-500">No funnel data available</div>
        )}
      </CardContent>
    </Card>
  );
}

export default ConversionWidget;

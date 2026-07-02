import React from "react";
import { prisma } from "@birdsim/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { CreatePlanForm } from "./CreatePlanForm";
import { DeletePlanButton } from "./DeletePlanButton";
import { TogglePlanButton } from "./TogglePlanButton";

export default async function AdminPlansPage() {
  const plans = await prisma.plan.findMany({
    include: {
      country: true,
      region: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const countries = await prisma.country.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const regions = await prisma.region.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="p-6 md:p-12 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Plan Catalog Management
          </h1>
          <p className="text-sm text-slate-400">
            View, create, configure, and manage cellular eSIM plans.
          </p>
        </div>
        <CreatePlanForm countries={countries} regions={regions} />
      </div>

      <Card className="border-slate-800 bg-slate-900/60 shadow-2xl">
        <CardHeader>
          <CardTitle className="text-lg text-white font-bold">eSIM Plans Catalog ({plans.length})</CardTitle>
          <CardDescription className="text-slate-400 text-xs">
            List of eSIM packages registered in the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs uppercase bg-slate-950/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th scope="col" className="px-6 py-3">Plan Name</th>
                  <th scope="col" className="px-6 py-3">Target Destination</th>
                  <th scope="col" className="px-6 py-3">Data</th>
                  <th scope="col" className="px-6 py-3">Validity</th>
                  <th scope="col" className="px-6 py-3">Price</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => {
                  const targetName = plan.country?.name || plan.region?.name || "Global";
                  const targetFlag = plan.country?.flag || "🌐";
                  const formattedPrice = (plan.price / 100).toLocaleString("en-US", {
                    style: "currency",
                    currency: plan.currency,
                  });

                  return (
                    <tr key={plan.id} className="border-b border-slate-850 hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4 font-semibold text-white truncate max-w-[180px]">
                        {plan.name}
                        {(plan.isPopular || plan.isFeatured) && (
                          <div className="flex gap-1 mt-1">
                            {plan.isPopular && (
                              <span className="rounded bg-blue-500/10 border border-blue-500/25 px-1 py-0.5 text-[8px] font-semibold text-blue-400 uppercase">
                                Popular
                              </span>
                            )}
                            {plan.isFeatured && (
                              <span className="rounded bg-violet-500/10 border border-violet-500/25 px-1 py-0.5 text-[8px] font-semibold text-violet-400 uppercase">
                                Featured
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 font-medium text-slate-200">
                          <span>{targetFlag}</span>
                          {targetName}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-white">
                        {plan.dataAmount >= 1024
                          ? `${(plan.dataAmount / 1024).toFixed(0)} GB`
                          : `${plan.dataAmount} MB`}
                      </td>
                      <td className="px-6 py-4">{plan.validityDays} Days</td>
                      <td className="px-6 py-4 font-bold text-white">{formattedPrice}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          plan.isActive
                            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                            : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${plan.isActive ? "bg-emerald-400" : "bg-amber-400"}`} />
                          {plan.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        <TogglePlanButton planId={plan.id} isActive={plan.isActive} />
                        <DeletePlanButton planId={plan.id} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import React from "react";
import { prisma } from "@birdsim/db";
import { auth } from "~/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@birdsim/ui";
import { Wifi, Calendar, QrCode, Smartphone, Signal } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    redirect("/login");
  }

  const esims = await prisma.eSim.findMany({
    where: { userId: session.user.id },
    include: {
      order: {
        include: {
          plan: {
            include: {
              country: true,
              region: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#03000a] text-slate-100 p-6 md:p-12 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            My eSIMs
          </h1>
          <p className="text-sm text-slate-400">Manage cellular profiles, track active data allowances, and scan installation codes.</p>
        </div>
        <Link href="/">
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-xs font-semibold py-2 px-4 rounded-xl shadow-lg">
            Add New eSIM
          </Button>
        </Link>
      </div>

      {esims.length === 0 ? (
        <Card className="border-white/5 bg-slate-950/40 p-12 text-center max-w-xl mx-auto rounded-2xl">
          <CardHeader className="flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-violet-500/10 border border-violet-500/25 flex items-center justify-center mb-4 text-violet-400">
              <Smartphone className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-bold text-white">No active eSIM profiles</CardTitle>
            <CardDescription className="text-slate-400 mt-1 max-w-xs mx-auto">
              You do not have any cellular profiles provisioned yet. Complete a checkout purchase to receive an installation QR.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Link href="/">
              <Button className="bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold px-6 py-2 rounded-xl">
                Purchase Plan
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl">
          {esims.map((esim) => {
            const plan = esim.order.plan;
            const parentName = plan.country?.name || plan.region?.name || "Global";
            const flag = plan.country?.flag || "🌐";

            const dataFormatted =
              plan.dataAmount >= 1024
                ? `${(plan.dataAmount / 1024).toFixed(0)} GB`
                : `${plan.dataAmount} MB`;

            const dateStr = new Date(esim.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });

            return (
              <Card
                key={esim.id}
                className="border-white/5 bg-slate-950/40 hover:border-violet-500/30 hover:bg-slate-950/80 transition-all duration-350 flex flex-col justify-between shadow-xl rounded-2xl overflow-hidden group"
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{flag}</span>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-semibold block">{parentName}</span>
                        <span className="font-bold text-white text-sm tracking-tight">{plan.name}</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9px] font-bold text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                      <Signal className="h-3 w-3" />
                      {esim.activationStatus}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="py-3 border-t border-b border-white/5 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">ICCID:</span>
                    <span className="font-mono text-slate-300 font-semibold">{esim.iccid}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Speed:</span>
                    <span className="font-medium text-slate-300 flex items-center gap-1">
                      <Wifi className="h-3.5 w-3.5 text-sky-400" />
                      {plan.networkType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Data allowance:</span>
                    <span className="font-bold text-white">{dataFormatted} / {plan.validityDays} Days</span>
                  </div>
                </CardContent>

                <CardFooter className="pt-3 pb-4 flex justify-between items-center gap-2">
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Issued {dateStr}
                  </span>
                  <Link href={`/dashboard/orders/${esim.orderId}`}>
                    <Button
                      size="sm"
                      className="bg-white/5 hover:bg-white/10 text-slate-200 border border-white/5 hover:border-white/10 text-xs font-semibold py-1 rounded-xl flex items-center gap-1.5"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      QR Code
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}

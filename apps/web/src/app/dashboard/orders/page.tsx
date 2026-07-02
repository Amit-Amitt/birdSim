import React from "react";
import { prisma } from "@birdsim/db";
import { auth } from "~/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { CreditCard, Calendar, ArrowRight } from "lucide-react";
import { CancelOrderButton } from "./CancelOrderButton";

export default async function OrderHistoryPage() {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    redirect("/login");
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      plan: {
        include: {
          country: true,
          region: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#03000a] text-slate-100 p-6 md:p-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Purchase History</h1>
          <p className="text-sm text-slate-400">View and manage all your eSIM cards, payment invoices, and provisioning states.</p>
        </div>
        <Link href="/">
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-xs font-semibold py-2 px-4 rounded-xl shadow-lg">
            Buy New eSIM Plan
          </Button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <Card className="border-white/5 bg-slate-950/40 p-12 text-center max-w-xl mx-auto rounded-2xl">
          <CardHeader className="flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-violet-500/10 border border-violet-500/25 flex items-center justify-center mb-4 text-violet-400">
              <CreditCard className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-bold text-white">No purchases found</CardTitle>
            <CardDescription className="text-slate-400 mt-1 max-w-xs mx-auto">
              You haven&apos;t ordered any eSIM packages yet. Browse our destination plans to get connected.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Link href="/">
              <Button className="bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold px-6 py-2 rounded-xl">
                Browse Destinations
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4 max-w-4xl">
          {orders.map((order) => {
            const formattedPrice = (order.totalAmount / 100).toLocaleString("en-US", {
              style: "currency",
              currency: order.currency,
            });

            const dateStr = new Date(order.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });

            const parentName = order.plan.country?.name || order.plan.region?.name || "Global";
            const flag = order.plan.country?.flag || "🌐";

            return (
              <Card
                key={order.id}
                className="border-white/5 bg-slate-950/40 hover:bg-slate-950/80 transition-all duration-300 rounded-2xl overflow-hidden shadow-lg group"
              >
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  {/* Left Column: Plan & Details */}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xl">{flag}</span>
                      <span className="font-bold text-white text-base tracking-tight">{order.plan.name}</span>
                      <span className="text-xs text-slate-500">({parentName})</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span className="font-mono text-violet-400/80">{order.orderNumber}</span>
                      <span className="flex items-center gap-1 text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {dateStr}
                      </span>
                    </div>
                  </div>

                  {/* Middle Column: Status & Price */}
                  <div className="flex items-center gap-4 sm:text-right">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-white">{formattedPrice}</p>
                      <div>
                        {order.status === "COMPLETED" && (
                          <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                            Completed
                          </span>
                        )}
                        {order.status === "PENDING" && (
                          <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/20">
                            Pending
                          </span>
                        )}
                        {order.status === "CANCELLED" && (
                          <span className="inline-flex items-center rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-400 border border-red-500/20">
                            Cancelled
                          </span>
                        )}
                        {order.paymentStatus === "REFUNDED" && (
                          <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-400 border border-blue-500/20">
                            Refunded
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start pt-3 sm:pt-0 border-t sm:border-t-0 border-white/5">
                    {order.status === "PENDING" && (
                      <CancelOrderButton orderId={order.id} />
                    )}
                    <Link href={`/dashboard/orders/${order.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-slate-300 hover:text-white hover:bg-white/5 text-xs font-semibold rounded-lg flex items-center gap-1"
                      >
                        Details
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}

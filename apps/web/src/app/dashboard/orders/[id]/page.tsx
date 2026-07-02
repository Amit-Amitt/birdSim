import React from "react";
import { prisma } from "@birdsim/db";
import { auth } from "~/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Button, Card, CardHeader, CardTitle, CardContent } from "@birdsim/ui";
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  Wifi,
  FileText,
  Clock,
} from "lucide-react";
import { CancelOrderButton } from "../CancelOrderButton";

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    redirect("/login");
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      plan: {
        include: {
          country: true,
          region: true,
        },
      },
      esims: true,
      transactions: true,
    },
  });

  if (!order) {
    notFound();
  }

  // Security: only allow the owner or admins to view this page
  if (order.userId !== session.user.id && session.user.role !== "ADMIN") {
    redirect("/dashboard/orders");
  }

  const formattedPrice = (order.totalAmount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: order.currency,
  });

  const parentName = order.plan.country?.name || order.plan.region?.name || "Global";
  const parentFlag = order.plan.country?.flag || "🌐";
  const eSim = order.esims[0] || null;

  return (
    <main className="min-h-screen bg-[#03000a] text-slate-100 p-6 md:p-12 space-y-8">
      {/* Back button and page header */}
      <div className="flex flex-col gap-4 border-b border-white/5 pb-6">
        <Link href="/dashboard/orders">
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white gap-1.5 px-3 py-1 rounded-xl hover:bg-white/5">
            <ChevronLeft className="h-4 w-4" />
            Back to Orders
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            Order Details
            <span className="font-mono text-lg font-medium text-slate-500">#{order.orderNumber}</span>
          </h1>
          <p className="text-xs text-slate-400">Review your payment invoice and view cellular eSIM profile configs.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Side: Summary & Billing Invoice */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-white/5 bg-slate-950/40 p-6 rounded-2xl shadow-xl">
            <CardHeader className="px-0 pt-0 pb-4 border-b border-white/5">
              <CardTitle className="text-lg text-white font-extrabold flex items-center gap-2">
                <FileText className="h-5 w-5 text-violet-400" />
                Plan Information
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 pt-4 grid gap-6 sm:grid-cols-2 text-sm">
              <div className="space-y-1">
                <span className="text-slate-500 block text-xs uppercase font-semibold">eSIM Destination</span>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{parentFlag}</span>
                  <span className="font-bold text-white">{parentName}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block text-xs uppercase font-semibold">Plan Name</span>
                <span className="font-bold text-white">{order.plan.name}</span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block text-xs uppercase font-semibold">Data Allowance</span>
                <span className="font-bold text-white">
                  {order.plan.dataAmount >= 1024
                    ? `${(order.plan.dataAmount / 1024).toFixed(0)} GB`
                    : `${order.plan.dataAmount} MB`}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block text-xs uppercase font-semibold">Validity Period</span>
                <span className="font-bold text-white">{order.plan.validityDays} Days</span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block text-xs uppercase font-semibold">Network Speed</span>
                <span className="inline-flex items-center gap-1 rounded bg-white/5 border border-white/5 px-2 py-0.5 text-xs text-slate-350 font-medium">
                  <Wifi className="h-3 w-3 text-sky-400" />
                  {order.plan.networkType}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block text-xs uppercase font-semibold">Activation Policy</span>
                <span className="font-medium text-slate-300">{order.plan.activationType}</span>
              </div>
            </CardContent>
          </Card>

          {/* Billing Transaction History */}
          <Card className="border-white/5 bg-slate-950/40 p-6 rounded-2xl shadow-xl">
            <CardHeader className="px-0 pt-0 pb-4 border-b border-white/5">
              <CardTitle className="text-lg text-white font-extrabold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-sky-400" />
                Payment & Billing Invoice
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 pt-4 space-y-4">
              <div className="rounded-xl bg-slate-950 border border-white/5 p-4 space-y-3 text-xs text-slate-350">
                <div className="flex justify-between">
                  <span>Price:</span>
                  <span className="font-semibold text-slate-200">{formattedPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax & Fees:</span>
                  <span className="text-emerald-400 font-semibold">None</span>
                </div>
                <div className="border-t border-white/5 my-1" />
                <div className="flex justify-between text-sm font-bold text-white">
                  <span>Total Paid:</span>
                  <span>{formattedPrice}</span>
                </div>
              </div>

              {/* Transactions Logs */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Transaction logs</h4>
                {order.transactions.length === 0 ? (
                  <p className="text-xs text-slate-500">No payment transaction records linked yet.</p>
                ) : (
                  <div className="space-y-2">
                    {order.transactions.map((tx) => (
                      <div key={tx.id} className="flex justify-between items-center rounded-xl bg-slate-950 border border-white/5 px-4 py-3 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-bold text-white">{tx.provider} payment</p>
                          <p className="text-slate-500">{new Date(tx.createdAt).toLocaleString()}</p>
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 font-bold uppercase tracking-wider text-[9px] ${
                          tx.status === "SUCCESS"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: eSIM & Active QR Codes */}
        <div>
          <Card className="border-white/5 bg-slate-950/60 p-6 rounded-2xl shadow-xl sticky top-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">eSIM Profile Status</h3>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-slate-500">Payment status:</span>
                <span className={`text-xs font-bold uppercase ${
                  order.paymentStatus === "PAID" ? "text-emerald-400" : "text-amber-400"
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-slate-500">Order lifecycle:</span>
                <span className={`text-xs font-bold uppercase ${
                  order.status === "COMPLETED" ? "text-emerald-400" : "text-amber-400"
                }`}>
                  {order.status}
                </span>
              </div>
            </div>

            {order.status === "PENDING" && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-3">
                <div className="flex gap-2">
                  <Clock className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Pending Settlement</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      We are waiting for Razorpay payment confirmation.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 pt-1.5 border-t border-white/5">
                  <CancelOrderButton orderId={order.id} />
                </div>
              </div>
            )}

            {order.status === "CANCELLED" && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex gap-3">
                <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Order Cancelled</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    This order was cancelled. No charges were captured.
                  </p>
                </div>
              </div>
            )}

            {order.paymentStatus === "REFUNDED" && (
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 flex gap-3">
                <AlertCircle className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Payment Refunded</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Your payment was successfully refunded. Cellular service is disabled.
                  </p>
                </div>
              </div>
            )}

            {order.status === "COMPLETED" && eSim && (
              <div className="space-y-6">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">eSIM Provisioned</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      The eSIM profile is fully configured and live on cellular networks.
                    </p>
                  </div>
                </div>

                {eSim.qrCodeUrl && (
                  <div className="border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-950/60 space-y-4 shadow-inner text-center">
                    <div className="p-3 bg-white rounded-xl shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={eSim.qrCodeUrl} alt="eSIM QR" className="h-32 w-32 object-contain" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-300">Scan QR Code to install eSIM on your device.</p>
                      {eSim.activationCode && (
                        <div className="pt-2">
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">LPA String</p>
                          <code className="text-[10px] select-all bg-slate-900 px-2 py-1 rounded border border-white/5 text-violet-300 break-all block mt-1">
                            {eSim.activationCode}
                          </code>
                        </div>
                      )}
                      <p className="text-[10px] text-slate-500 font-semibold uppercase pt-2">ICCID Identifier</p>
                      <code className="text-[10px] bg-slate-900 px-2 py-1 rounded border border-white/5 text-slate-400 block font-mono">
                        {eSim.iccid}
                      </code>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}

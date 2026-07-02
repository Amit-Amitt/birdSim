import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@birdsim/db";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@birdsim/ui";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { VerificationWidget } from "./VerificationWidget";

interface SuccessPageProps {
  searchParams: Promise<{ order_id?: string; session_id?: string }>;
}

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const { order_id } = await searchParams;

  if (!order_id) {
    notFound();
  }

  const order = await prisma.order.findUnique({
    where: { id: order_id },
    include: {
      plan: {
        include: {
          country: true,
          region: true,
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const formattedPrice = (order.totalAmount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: order.currency,
  });

  const parentName = order.plan.country?.name || order.plan.region?.name || "Global";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 dark">
      <div className="absolute pointer-events-none inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.1),transparent_50%)]" />

      <Card className="w-full max-w-xl border-slate-800 bg-slate-900 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400" />

        <CardHeader className="text-center pt-8 pb-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mb-4 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-extrabold text-white tracking-tight">
            Order Confirmed!
          </CardTitle>
          <CardDescription className="text-slate-400 mt-1">
            Thank you for choosing BirdSIM. Your cellular connectivity is ready.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pt-2">
          {/* Order Meta Panel */}
          <div className="rounded-lg bg-slate-950 border border-slate-850 p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Number:</span>
              <span className="font-mono font-semibold text-violet-400">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Destination:</span>
              <span className="font-semibold text-slate-200">{parentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Plan:</span>
              <span className="font-semibold text-slate-200">{order.plan.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Amount Paid:</span>
              <span className="font-bold text-white">{formattedPrice}</span>
            </div>
          </div>

          {/* Verification Widget & Real eSIM details */}
          <VerificationWidget orderId={order.id} />
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-800/80">
          <Link href="/" className="w-full">
            <Button variant="outline" className="w-full border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-300">
              Back to Catalog
            </Button>
          </Link>
          <Link href="/dashboard" className="w-full">
            <Button className="w-full bg-blue-600 hover:bg-blue-550 text-white font-semibold">
              Go to My eSIMs
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

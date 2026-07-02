import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@birdsim/db";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@birdsim/ui";
import Link from "next/link";
import { auth } from "~/auth";
import Script from "next/script";
import { RazorpayCheckoutButton } from "./RazorpayCheckoutButton";

interface PlanPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PlanPage({ params }: PlanPageProps) {
  const { slug } = await params;
  const session = await auth();

  const plan = await prisma.plan.findFirst({
    where: { slug, isActive: true },
    include: {
      country: true,
      region: true,
    },
  });

  if (!plan) {
    notFound();
  }

  const formattedPrice = (plan.price / 100).toLocaleString("en-US", {
    style: "currency",
    currency: plan.currency,
  });

  const parentName = plan.country?.name || plan.region?.name || "Global";
  const parentFlag = plan.country?.flag || "🌐";
  const parentSlug = plan.country?.slug ? `/countries/${plan.country.slug}` : "/";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 dark">
      <main className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center sm:justify-between">
          <Link href={parentSlug}>
            <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800">
              ← Back to {parentName}
            </Button>
          </Link>
          <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
            eSIM Plan Specifications
          </span>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {/* Main Info Column */}
          <div className="md:col-span-2 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{parentFlag}</span>
                <span className="text-sm font-semibold tracking-wider text-blue-400 uppercase">
                  {parentName} eSIM
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight md:text-4xl">
                {plan.name}
              </h1>
              <p className="text-slate-400 text-sm md:text-base">
                {plan.description || `Enjoy seamless, high-speed mobile data access during your trip to ${parentName}.`}
              </p>
            </div>

            <Card className="border-slate-800 bg-slate-900/40">
              <CardHeader>
                <CardTitle className="text-lg text-white">Technical Details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 text-sm text-slate-300">
                <div className="rounded-lg bg-slate-950/50 border border-slate-850 p-4">
                  <span className="text-slate-500 block text-xs uppercase font-semibold">Data Allowance</span>
                  <span className="text-2xl font-extrabold text-white">
                    {plan.dataAmount >= 1024
                      ? `${(plan.dataAmount / 1024).toFixed(0)} GB`
                      : `${plan.dataAmount} MB`}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-950/50 border border-slate-850 p-4">
                  <span className="text-slate-500 block text-xs uppercase font-semibold">Validity Period</span>
                  <span className="text-2xl font-extrabold text-white">
                    {plan.validityDays} Days
                  </span>
                </div>

                <div className="rounded-lg bg-slate-950/50 border border-slate-850 p-4">
                  <span className="text-slate-500 block text-xs uppercase font-semibold">Network Speed</span>
                  <span className="text-lg font-bold text-white">
                    {plan.networkType}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-950/50 border border-slate-850 p-4">
                  <span className="text-slate-500 block text-xs uppercase font-semibold">Activation Policy</span>
                  <span className="text-lg font-bold text-white">
                    {plan.activationType}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/40">
              <CardHeader>
                <CardTitle className="text-lg text-white">Plan Coverage & Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-slate-400">
                <p>
                  {plan.coverageDescription || 
                    `This eSIM plan operates on premium local partner networks within ${parentName}. It provides reliable internet connectivity as soon as you land.`
                  }
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-300 text-xs">
                    <span className="text-blue-500">✓</span> Instant provisioning via QR Code
                  </div>
                  <div className="flex items-center gap-2 text-slate-300 text-xs">
                    <span className="text-blue-500">✓</span> High-speed 5G or 4G LTE roaming networks
                  </div>
                  <div className="flex items-center gap-2 text-slate-300 text-xs">
                    <span className="text-blue-500">✓</span> No physical SIM cards or passport checks required
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Pricing & Checkout Column */}
          <div>
            <Card className="border-slate-800 bg-slate-900 shadow-xl sticky top-6">
              <CardHeader className="text-center pb-4">
                <CardDescription className="text-slate-400">Total Purchase Price</CardDescription>
                <CardTitle className="text-4xl font-extrabold text-white mt-1">
                  {formattedPrice}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md bg-slate-950 border border-slate-850 p-3 text-xs text-slate-400 space-y-2">
                  <div className="flex justify-between">
                    <span>eSIM Cost:</span>
                    <span className="text-slate-200">{formattedPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Activation Fee:</span>
                    <span className="text-green-400">Free</span>
                  </div>
                  <div className="border-t border-slate-800 my-1" />
                  <div className="flex justify-between font-bold text-slate-200">
                    <span>Total:</span>
                    <span>{formattedPrice}</span>
                  </div>
                </div>

                {session ? (
                  <RazorpayCheckoutButton
                    planId={plan.id}
                    planName={plan.name}
                    formattedPrice={formattedPrice}
                    userEmail={session.user.email}
                    userName={session.user.name}
                  />
                ) : (
                  <Link href={`/login?callbackUrl=/plans/${plan.slug}`}>
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-md shadow-lg shadow-blue-900/30"
                    >
                      Login to Purchase
                    </Button>
                  </Link>
                )}
              </CardContent>
              <CardFooter className="justify-center border-t border-slate-800/80 pt-4 text-xs text-slate-500">
                <span>Secure payment via Razorpay</span>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
    </div>
  );
}

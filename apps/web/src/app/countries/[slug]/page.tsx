import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@birdsim/db";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@birdsim/ui";
import Link from "next/link";

interface CountryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { slug } = await params;

  const country = await prisma.country.findFirst({
    where: { slug, isActive: true },
    include: {
      plans: {
        where: { isActive: true },
        orderBy: { price: "asc" },
      },
    },
  });

  if (!country) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 dark">
      {/* Hero Banner */}
      <div className="relative h-[40vh] w-full overflow-hidden">
        {country.heroImage ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={country.heroImage}
              alt={country.name}
              className="h-full w-full object-cover brightness-[0.4]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          </>
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-violet-950 via-slate-900 to-indigo-950" />
        )}

        <div className="absolute bottom-8 left-0 right-0 mx-auto max-w-5xl px-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">{country.flag || "🌐"}</span>
            <h1 className="text-3xl font-extrabold md:text-5xl text-white tracking-tight">
              {country.name}
            </h1>
          </div>
          <p className="max-w-2xl text-slate-300 text-sm md:text-base">
            {country.description || `High-speed 4G/5G eSIM plans for seamless connectivity across ${country.name}.`}
          </p>
        </div>
      </div>

      {/* Plans List */}
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white md:text-2xl">Available eSIM Plans</h2>
            <p className="text-xs text-slate-400">Choose a data plan that fits your travel duration and needs.</p>
          </div>
          <Link href="/">
            <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800">
              ← Back to search
            </Button>
          </Link>
        </div>

        {country.plans.length === 0 ? (
          <Card className="border-slate-800 bg-slate-900/50 p-12 text-center">
            <CardDescription className="text-slate-400 mb-4">
              No plans available for this country at the moment.
            </CardDescription>
            <Link href="/">
              <Button className="bg-blue-600 hover:bg-blue-500 text-white">Find Other Destinations</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {country.plans.map((plan) => {
              const formattedPrice = (plan.price / 100).toLocaleString("en-US", {
                style: "currency",
                currency: plan.currency,
              });

              return (
                <Card
                  key={plan.id}
                  className={`border-slate-800 bg-slate-900/60 transition-all duration-300 hover:-translate-y-1 hover:border-slate-700 hover:bg-slate-900 ${
                    plan.isPopular ? "ring-1 ring-blue-500/50" : ""
                  }`}
                >
                  <CardHeader className="relative pb-2">
                    {plan.isPopular && (
                      <span className="absolute top-4 right-4 rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
                        Popular
                      </span>
                    )}
                    <CardTitle className="text-lg text-white font-bold">{plan.name}</CardTitle>
                    <CardDescription className="text-slate-400 text-xs line-clamp-2">
                      {plan.description || "Instant activation, high-speed mobile data."}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-white">{formattedPrice}</span>
                      <span className="text-xs text-slate-500">/ plan</span>
                    </div>

                    <div className="border-t border-slate-800/80 my-2" />

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                      <div>
                        <span className="text-slate-500 block">Data Amount</span>
                        <span className="font-semibold text-white">
                          {plan.dataAmount >= 1024
                            ? `${(plan.dataAmount / 1024).toFixed(0)} GB`
                            : `${plan.dataAmount} MB`}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Validity</span>
                        <span className="font-semibold text-white">{plan.validityDays} Days</span>
                      </div>
                      <div className="col-span-2 mt-1">
                        <span className="text-slate-500 block">Network</span>
                        <span className="font-semibold text-white">{plan.networkType}</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="pt-2">
                    <Link href={`/plans/${plan.slug}`} className="w-full">
                      <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold">
                        View Details
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

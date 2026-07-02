"use client";

import React from "react";
import { useAnalytics } from "../../hooks/useAnalytics";
import {
  MetricCard,
  RevenueWidget,
  ConversionWidget,
  SystemHealthWidget,
  ProviderHealthWidget,
} from "../../components/dashboard";
import { Users, CreditCard, Radio, ShieldAlert } from "lucide-react";

export default function AdminDashboard() {
  const { data: metrics, isLoading } = useAnalytics();

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  return (
    <div className="relative min-h-screen bg-[#020205] text-white p-6 md:p-12 overflow-hidden">
      {/* Dynamic Background Gradients */}
      <div className="pointer-events-none absolute left-[-15%] top-[-15%] h-[50vw] w-[50vw] rounded-full bg-[#7c3aed] opacity-10 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-[-15%] right-[-15%] h-[50vw] w-[50vw] rounded-full bg-[#0284c7] opacity-10 blur-[130px]" />

      <div className="mx-auto max-w-7xl space-y-8 relative z-10">
        {/* Dashboard Title & Top Stats */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 via-indigo-300 to-sky-400 bg-clip-text text-transparent">
              BirdSIM SRE & Ops Center
            </h1>
            <p className="text-sm text-slate-400">
              Live service status, business metrics, and database health logs
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/5 px-3 py-1 text-xs font-semibold text-violet-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            SYSTEMS STABLE
          </div>
        </header>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total Customers"
            value={metrics?.totalUsers || 0}
            description="registered users"
            trend={{ value: 12.4, isPositive: true }}
            icon={<Users className="h-5 w-5" />}
            loading={isLoading}
          />
          <MetricCard
            title="Active Sessions"
            value={metrics?.activeUsers24h || 0}
            description="past 24 hours"
            trend={{ value: 8.2, isPositive: true }}
            icon={<Radio className="h-5 w-5" />}
            loading={isLoading}
          />
          <MetricCard
            title="Order Sales volume"
            value={formatCurrency(metrics?.totalRevenueCents || 0)}
            description="lifetime revenue"
            trend={{ value: 14.8, isPositive: true }}
            icon={<CreditCard className="h-5 w-5" />}
            loading={isLoading}
          />
          <MetricCard
            title="Active eSIM Profiles"
            value={metrics?.totalEsims || 0}
            description="provisioned globally"
            trend={{ value: 18.2, isPositive: true }}
            icon={<ShieldAlert className="h-5 w-5" />}
            loading={isLoading}
          />
        </div>

        {/* Dynamic Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue chart (takes 2 cols in desktop) */}
          <div className="lg:col-span-2 space-y-6">
            <RevenueWidget />
            <ProviderHealthWidget />
          </div>

          {/* Funnel and System usage */}
          <div className="space-y-6">
            <ConversionWidget />
            <SystemHealthWidget />
          </div>
        </div>
      </div>
    </div>
  );
}

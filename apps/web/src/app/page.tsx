"use client";

import React, { useState } from "react";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Input } from "@birdsim/ui";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCountries, usePlans } from "../hooks/useCatalog";
import { LogoutButton } from "../components/LogoutButton";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Globe,
  Zap,
  Wifi,
  ChevronRight,
  TrendingUp,
  Cpu,
  Shield,
  Activity,
  Compass,
  ArrowRight,
  Star,
  ChevronDown,
  Sparkles,
  Menu,
  X,
} from "lucide-react";

export default function Home() {
  const { data: session } = useSession();
  const { data: countries = [], isLoading: loadingCountries } = useCountries();
  const { data: plans = [], isLoading: loadingPlans } = usePlans();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("ALL");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Available regions/continents for filter tabs
  const availableRegions = ["ALL", "Asia", "Europe", "North America", "South America", "Africa", "Oceania"];

  // Filter countries matching search query & region tab
  const filteredCountries = countries.filter((country: any) => {
    if (!country.isActive) return false;
    const matchesSearch =
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.isoCode.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRegion =
      selectedRegion === "ALL" ||
      (country.region?.name && country.region.name.toLowerCase().includes(selectedRegion.toLowerCase())) ||
      (selectedRegion === "Asia" && ["japan", "vietnam", "singapore", "thailand", "south-korea", "china"].includes(country.slug)) ||
      (selectedRegion === "Europe" && ["united-kingdom", "france", "germany", "italy", "spain", "greece"].includes(country.slug)) ||
      (selectedRegion === "North America" && ["united-states", "canada", "mexico"].includes(country.slug));

    return matchesSearch && matchesRegion;
  });

  const featuredPlans = plans.filter((plan: any) => plan.isActive && plan.isFeatured).slice(0, 3);

  // FAQ Accordion Data
  const faqData = [
    {
      question: "What is an eSIM and how does it work?",
      answer: "An eSIM (embedded SIM) is a digital SIM that allows you to activate a cellular data plan without having to use a physical SIM card. It is pre-installed in modern smartphones and configures instantly via a QR scan.",
    },
    {
      question: "Will my phone work with BirdSIM eSIMs?",
      answer: "BirdSIM works with all unlocked iOS and Android devices that support eSIM technology. This includes iPhone 11 and newer, Google Pixel 3 and newer, and Samsung Galaxy S20 and newer.",
    },
    {
      question: "When should I install my eSIM plan?",
      answer: "We recommend installing your eSIM the day before you travel. You can do this at home over Wi-Fi. The data plan will only start counting and activate once you arrive at your destination and connect to the local network.",
    },
    {
      question: "Can I make phone calls or send SMS?",
      answer: "Our eSIM packages are data-only profiles optimized for high-speed internet. You can make crystal-clear calls and send messages using IP-based apps like WhatsApp, FaceTime, Skype, or Telegram.",
    },
  ];

  return (
    <main className="relative flex min-h-screen flex-col items-center overflow-x-hidden bg-[#030712] text-white selection:bg-[#0052CC]/40 selection:text-white">
      {/* Ambient background glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,82,204,0.18),transparent_70%)] pointer-events-none" />
      <div className="absolute top-[800px] left-[-20%] w-[600px] h-[600px] rounded-full bg-[#00C2FF]/5 blur-[160px] pointer-events-none" />
      <div className="absolute top-[1600px] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#0052CC]/5 blur-[150px] pointer-events-none" />
      
      {/* Grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#030712]/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0052CC] to-[#00C2FF] shadow-lg shadow-[#0052CC]/25">
                <Compass className="h-4.5 w-4.5 text-white" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-white">
                BirdSIM
              </span>
            </Link>
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#94A3B8]">
              <a href="#destinations" className="hover:text-white transition-colors">Destinations</a>
              <a href="#coverage" className="hover:text-white transition-colors">Coverage</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#faq" className="hover:text-white transition-colors">Support</a>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {mounted && session ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs text-[#94A3B8]">
                  Hello, <strong className="text-white font-medium">{session.user?.name}</strong>
                </span>
                <Link
                  href={session.user.role === "ADMIN" ? "/admin" : "/dashboard"}
                  className="rounded-xl bg-[#0052CC] hover:bg-[#0052CC]/90 text-white text-xs font-semibold py-1.5 px-4 shadow-md transition-colors"
                >
                  Dashboard
                </Link>
                <LogoutButton className="w-auto border border-white/10 bg-white/5 hover:bg-white/10 text-white hover:text-white" />
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="border border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold py-1.5 px-4 rounded-xl transition-colors"
                >
                  Login
                </Link>
                <a
                  href="#destinations"
                  className="rounded-xl bg-white text-[#030712] hover:bg-slate-200 text-xs font-bold py-1.5 px-4 shadow-md transition-colors"
                >
                  Get eSIM
                </a>
              </>
            )}
            
            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors focus:outline-none"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden w-full border-t border-white/5 bg-[#030712]/95 backdrop-blur-md px-6 py-4 flex flex-col z-40 overflow-hidden"
            >
              <a
                href="#destinations"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-sm font-medium text-[#94A3B8] hover:text-white transition-colors py-2.5 border-b border-white/5"
              >
                Destinations
              </a>
              <a
                href="#coverage"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-sm font-medium text-[#94A3B8] hover:text-white transition-colors py-2.5 border-b border-white/5"
              >
                Coverage
              </a>
              <a
                href="#pricing"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-sm font-medium text-[#94A3B8] hover:text-white transition-colors py-2.5 border-b border-white/5"
              >
                Pricing
              </a>
              <a
                href="#features"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-sm font-medium text-[#94A3B8] hover:text-white transition-colors py-2.5 border-b border-white/5"
              >
                Features
              </a>
              <a
                href="#faq"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-sm font-medium text-[#94A3B8] hover:text-white transition-colors py-2.5"
              >
                Support
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-20 pb-24 grid lg:grid-cols-12 gap-12 items-center">
        {/* Left Side Info */}
        <div className="lg:col-span-7 space-y-8 text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00C2FF]/30 bg-[#00C2FF]/10 px-3 py-1 text-xs font-bold text-[#00C2FF]">
            <Sparkles className="h-3 w-3" />
            <span>Stay Connected Anywhere</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight text-white leading-[1.05]">
              Stay Connected <br />
              <span className="bg-gradient-to-r from-[#00C2FF] via-[#0052CC] to-violet-500 bg-clip-text text-transparent">
                Anywhere in the World
              </span>
            </h1>
            <p className="max-w-2xl text-base text-[#94A3B8] leading-relaxed">
              Instant eSIM activation in 190+ countries. Buy, scan and connect in seconds. Skip local lines and costly roaming charges forever.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <a
              href="#destinations"
              className="inline-flex items-center justify-center bg-gradient-to-r from-[#0052CC] to-[#00C2FF] hover:opacity-90 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-[#0052CC]/25 transition-opacity"
            >
              Get Your eSIM
            </a>
            <a
              href="#coverage"
              className="inline-flex items-center justify-center border border-white/10 hover:bg-white/5 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
            >
              Explore Destinations
            </a>
          </div>

          {/* Trust Indicators */}
          <div className="border-t border-white/5 pt-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl font-black text-white">190+</p>
              <p className="text-xs text-[#94A3B8] font-medium uppercase mt-0.5">Countries</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">Instant</p>
              <p className="text-xs text-[#94A3B8] font-medium uppercase mt-0.5">Delivery</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">24/7</p>
              <p className="text-xs text-[#94A3B8] font-medium uppercase mt-0.5">Support</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">5G LTE</p>
              <p className="text-xs text-[#94A3B8] font-medium uppercase mt-0.5">Coverage</p>
            </div>
          </div>
        </div>

        {/* Right Side Visualizer */}
        <div className="lg:col-span-5 relative flex justify-center items-center h-[420px] w-full">
          {/* Glowing central node */}
          <div className="absolute h-64 w-64 rounded-full bg-[#0052CC]/15 blur-[60px] animate-pulse" />

          {/* Connected flight route nodes SVG */}
          <svg className="absolute inset-0 w-full h-full opacity-35" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M 50,150 Q 150,50 250,150 T 450,150"
              fill="none"
              stroke="url(#grad)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <path
              d="M 100,300 Q 250,150 400,300"
              fill="none"
              stroke="url(#grad)"
              strokeWidth="1.5"
              strokeDasharray="6 3"
            />
            <defs>
              <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00C2FF" />
                <stop offset="100%" stopColor="#0052CC" />
              </linearGradient>
            </defs>
          </svg>

          {/* Floating Glassmorphic eSIM card */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-10 left-12 w-64 rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md shadow-2xl"
          >
            <div className="flex justify-between items-start">
              <Compass className="h-6 w-6 text-[#00C2FF]" />
              <span className="text-[10px] bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/20 px-2 py-0.5 rounded-full font-bold uppercase">
                Active
              </span>
            </div>
            <div className="mt-8 space-y-1">
              <p className="text-[9px] uppercase tracking-wider text-[#94A3B8]">Global Cellular Profile</p>
              <p className="text-base font-extrabold text-white">BirdSIM Premium</p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/5 flex justify-between text-[10px] text-[#94A3B8]">
              <span>ICCID: 89049032...</span>
              <span>5G Network</span>
            </div>
          </motion.div>

          {/* Floating Data Usage Card */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: [0, 15, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-8 right-6 w-60 rounded-2xl border border-white/10 bg-slate-950/80 p-5 backdrop-blur-lg shadow-2xl"
          >
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#0052CC]" />
              <span className="text-xs font-bold text-white">Live Data Balance</span>
            </div>
            <div className="mt-4 flex justify-between items-end">
              <span className="text-2xl font-black text-white">14.8 GB</span>
              <span className="text-[10px] text-[#94A3B8]">of 20 GB remaining</span>
            </div>
            <div className="mt-3 w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#0052CC] to-[#00C2FF] rounded-full" style={{ width: "74%" }} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Destination Search (Airbnb style) */}
      <section id="destinations" className="relative z-20 w-full max-w-5xl px-6 py-6 scroll-mt-24">
        <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-r from-[#0052CC]/10 to-[#00C2FF]/10 blur-xl opacity-75" />
        
        <div className="rounded-3xl border border-white/5 bg-[#0A2540]/30 p-6 backdrop-blur-md shadow-2xl">
          <div className="grid md:grid-cols-12 gap-4 items-center">
            {/* Search Input */}
            <div className="md:col-span-8 flex gap-3 items-center bg-slate-950/60 rounded-2xl border border-white/5 p-3">
              <Search className="h-5 w-5 text-[#94A3B8] ml-2" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Where are you traveling next? (e.g. Dubai, Japan, Thailand, USA)"
                className="border-none bg-transparent text-white shadow-none placeholder:text-slate-500 focus-visible:ring-0 text-sm py-2"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-xs text-[#94A3B8] hover:text-white px-2">
                  Clear
                </button>
              )}
            </div>

            {/* Quick search button */}
            <div className="md:col-span-4">
              <a href="#popular">
                <Button className="w-full bg-[#0052CC] hover:bg-[#0052CC]/90 text-white font-bold py-3 rounded-2xl shadow-lg">
                  Search Plans
                </Button>
              </a>
            </div>
          </div>

          {/* Popular Destination chips */}
          <div className="flex flex-wrap items-center gap-2 mt-4 text-xs text-[#94A3B8]">
            <span className="font-semibold text-white/70">Popular:</span>
            {["Dubai", "Thailand", "Japan", "Singapore", "Europe", "USA"].map((dest) => (
              <button
                key={dest}
                onClick={() => setSearchQuery(dest === "Dubai" ? "United Arab Emirates" : dest)}
                className="rounded-full border border-white/5 bg-white/5 px-3.5 py-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-all font-medium"
              >
                {dest}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations Grid */}
      <section id="popular" className="z-10 w-full max-w-7xl py-16 px-6 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/5 pb-6">
          <div>
            <h2 className="text-3xl font-black text-white">Popular Destinations</h2>
            <p className="text-sm text-[#94A3B8] mt-1">Select a destination below to configure your high-speed travel eSIM.</p>
          </div>

          {/* Region Tabs */}
          <div className="flex w-full md:w-auto overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] gap-1 bg-white/5 p-1 rounded-full border border-white/5">
            {availableRegions.map((region) => (
              <button
                key={region}
                onClick={() => setSelectedRegion(region)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all shrink-0 ${
                  selectedRegion === region
                    ? "bg-[#0052CC] text-white shadow-md"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {loadingCountries ? (
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="h-44 rounded-2xl bg-slate-950/40 border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : filteredCountries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-16 text-center text-[#94A3B8] bg-slate-950/20">
            <Globe className="mx-auto h-8 w-8 text-slate-600 mb-3" />
            No destination countries match your current filters.
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredCountries.map((country: any) => (
              <Link href={`/countries/${country.slug}`} key={country.id} className="group">
                <Card className="border-white/5 bg-slate-950/40 h-44 overflow-hidden hover:border-[#0052CC]/50 hover:bg-slate-950/80 transition-all duration-350 flex flex-col justify-end p-4 relative shadow-lg">
                  {country.heroImage ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={country.heroImage}
                        alt={country.name}
                        className="absolute inset-0 h-full w-full object-cover brightness-[0.25] group-hover:scale-105 transition-transform duration-350"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0A2540]/30 to-slate-950" />
                  )}
                  <div className="z-10 flex flex-col items-start w-full space-y-1">
                    <span className="text-2xl">{country.flag}</span>
                    <div className="flex items-center justify-between w-full">
                      <span className="font-extrabold text-white text-sm tracking-tight group-hover:text-[#00C2FF] transition-colors">
                        {country.name}
                      </span>
                      <ChevronRight className="h-4.5 w-4.5 text-[#94A3B8] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </div>
                    <span className="text-[10px] text-[#94A3B8]">Starting at $4.50</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How It Works (Timeline UI) */}
      <section className="z-10 w-full max-w-5xl py-20 px-6 space-y-16">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-white">How It Works</h2>
          <p className="text-sm text-[#94A3B8] max-w-md mx-auto">Get connected instantly in four simple steps without ever touching a SIM tray.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-8 relative">
          {/* Horizontal line for desktop */}
          <div className="hidden md:block absolute top-10 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#0052CC] via-[#00C2FF] to-[#0052CC] -z-10 opacity-30" />

          {[
            {
              step: "Step 1",
              title: "Choose Destination",
              desc: "Select the country or global region you are visiting and choose a data plan that fits your travel duration.",
              icon: Globe,
              glow: "bg-[#0052CC]",
            },
            {
              step: "Step 2",
              title: "Buy eSIM",
              desc: "Check out securely using Stripe. Your digital profile credentials are instantly reserved and sent to your email.",
              icon: CreditCardIcon,
              glow: "bg-[#00C2FF]",
            },
            {
              step: "Step 3",
              title: "Scan QR",
              desc: "Open your cellular system configurations, select 'Add eSIM', and scan the receipt QR code in your dashboard.",
              icon: QrCodeIcon,
              glow: "bg-indigo-500",
            },
            {
              step: "Step 4",
              title: "Connect Instantly",
              desc: "Turn on cellular data roaming when you land. Your phone will register to high-speed networks automatically.",
              icon: Zap,
              glow: "bg-emerald-500",
            },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="flex flex-col items-center text-center space-y-4 relative group">
                <div className={`h-20 w-20 rounded-2xl flex items-center justify-center border border-white/10 bg-slate-900/60 text-white relative shadow-xl`}>
                  <div className={`absolute inset-0 rounded-2xl ${item.glow} opacity-0 group-hover:opacity-20 blur-md transition-opacity duration-300`} />
                  <Icon className="h-8 w-8 text-[#00C2FF]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#00C2FF]">{item.step}</span>
                  <h4 className="text-lg font-bold text-white mt-1">{item.title}</h4>
                  <p className="text-xs text-[#94A3B8] leading-relaxed mt-2 max-w-[220px] mx-auto">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="z-10 w-full max-w-7xl py-16 px-6 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-white">Designed for Global Citizens</h2>
          <p className="text-sm text-[#94A3B8] max-w-lg mx-auto">No contracts, no surprise bills, no plastic waste. Just seamless global roaming.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: "Global Coverage",
              desc: "Connect to major carriers in over 190 countries. Automatically switches to the strongest local network.",
              icon: Globe,
            },
            {
              title: "Instant Activation",
              desc: "Skip airport stands. Provision and activate cellular plans on the go in under 60 seconds.",
              icon: Zap,
            },
            {
              title: "Affordable Data",
              desc: "Local rates from as low as $4.50. Save up to 10x compared to standard carrier roaming.",
              icon: Wifi,
            },
            {
              title: "No Physical SIM",
              desc: "100% digital. Leave your primary card in your phone to receive important calls and texts.",
              icon: Cpu,
            },
            {
              title: "Secure Payments",
              desc: "Checkout seamlessly using credit card, Apple Pay, or Google Pay via Stripe SSL validation.",
              icon: Shield,
            },
            {
              title: "24/7 Global Support",
              desc: "Our technical operations center is staffed day and night to keep you online wherever you fly.",
              icon: Activity,
            },
          ].map((feat, i) => {
            const Icon = feat.icon;
            return (
              <Card key={i} className="border-white/5 bg-slate-950/30 p-6 rounded-2xl hover:border-[#00C2FF]/30 hover:bg-slate-950/80 transition-all duration-300 shadow-xl">
                <div className="h-10 w-10 rounded-xl bg-[#0052CC]/10 border border-[#0052CC]/20 flex items-center justify-center text-[#00C2FF] mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-extrabold text-white text-base">{feat.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed mt-2">{feat.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Coverage Section (Interactive World Map) */}
      <section id="coverage" className="z-10 w-full max-w-5xl py-20 px-6 space-y-12 text-center">
        <div className="space-y-2">
          <h2 className="text-4xl font-black text-white">Worldwide Network Coverage</h2>
          <p className="text-sm text-[#94A3B8] max-w-md mx-auto">Wherever your wanderlust takes you, BirdSIM keeps you linked on fast LTE/5G networks.</p>
        </div>

        {/* Premium glowing world map visualization */}
        <div className="relative border border-white/5 bg-slate-950/40 rounded-3xl p-8 overflow-hidden shadow-2xl flex flex-col justify-center items-center min-h-[350px]">
          {/* Map image or grid */}
          <div className="absolute inset-0 bg-[#0052CC]/5 blur-[80px]" />
          
          {/* Minimalist Globe Dot Grid representation */}
          <div className="relative space-y-4 max-w-2xl text-center">
            <Globe className="h-16 w-16 mx-auto text-[#00C2FF] animate-spin-slow mb-4" />
            <h4 className="text-xl font-bold text-white">400+ Carrier Partners</h4>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              We partner directly with leading operators like T-Mobile, Vodafone, Orange, and SoftBank to route your data across local pipelines without throttled bandwidth.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              {["Orange", "T-Mobile", "Vodafone", "Softbank", "AIS", "Docomo", "AT&T"].map((net) => (
                <span key={net} className="rounded-lg bg-white/5 border border-white/5 px-3 py-1.5 text-[10px] font-bold text-slate-350 tracking-wider">
                  {net}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="z-10 w-full max-w-5xl py-16 px-6 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-white">Why Use BirdSIM?</h2>
          <p className="text-sm text-[#94A3B8]">Compare eSIM packages with traditional connection channels.</p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/5 bg-slate-950/40 shadow-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/5 bg-[#0A2540]/30 text-[#94A3B8] uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Feature</th>
                <th className="p-4 sm:p-5 text-white font-extrabold bg-[#0052CC]/10 border-x border-white/5">BirdSIM</th>
                <th className="p-4 sm:p-5">Traditional Roaming</th>
                <th className="p-4 sm:p-5">Airport SIM Cards</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300 font-medium">
              <tr>
                <td className="p-4 sm:p-5 font-bold text-white">Cost per GB</td>
                <td className="p-4 sm:p-5 text-[#00C2FF] font-black bg-[#0052CC]/5 border-x border-white/5">From $2.00 / GB</td>
                <td className="p-4 sm:p-5">$10.00 - $20.00 / GB</td>
                <td className="p-4 sm:p-5">From $6.00 / GB</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-bold text-white">Setup Time</td>
                <td className="p-4 sm:p-5 text-[#00C2FF] font-black bg-[#0052CC]/5 border-x border-white/5">&lt; 1 Minute</td>
                <td className="p-4 sm:p-5">Instant (but expensive)</td>
                <td className="p-4 sm:p-5">30 - 60 Minutes in queue</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-bold text-white">Identity Checks</td>
                <td className="p-4 sm:p-5 text-[#00C2FF] font-black bg-[#0052CC]/5 border-x border-white/5">None (Simple email auth)</td>
                <td className="p-4 sm:p-5">Carrier contract dependent</td>
                <td className="p-4 sm:p-5">Passport scan & registration</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-bold text-white">Keep Original Number</td>
                <td className="p-4 sm:p-5 text-[#00C2FF] font-black bg-[#0052CC]/5 border-x border-white/5">Yes (Dual-SIM standby)</td>
                <td className="p-4 sm:p-5">Yes</td>
                <td className="p-4 sm:p-5">No (Requires swapping)</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-bold text-white">Surprise Bills</td>
                <td className="p-4 sm:p-5 text-[#00C2FF] font-black bg-[#0052CC]/5 border-x border-white/5">No (Prepaid allowance)</td>
                <td className="p-4 sm:p-5">Yes (Bill shock)</td>
                <td className="p-4 sm:p-5">No</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Featured Plans Catalog Section */}
      {!searchQuery && (
        <section id="pricing" className="z-10 w-full max-w-7xl py-12 px-6 space-y-8 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] pointer-events-none rounded-full bg-[#0052CC]/5 blur-[100px]" />
          
          <div className="text-center space-y-2">
            <h2 className="text-4xl font-black text-white flex items-center justify-center gap-2">
              <TrendingUp className="h-6 w-6 text-[#00C2FF]" />
              Featured Packages
            </h2>
            <p className="text-sm text-[#94A3B8] max-w-lg mx-auto">
              Optimized for regional travel or remote work. Stay connected across borders seamlessly.
            </p>
          </div>

          {loadingPlans ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="h-56 rounded-2xl bg-slate-950/40 border border-white/5 animate-pulse" />
              ))}
            </div>
          ) : featuredPlans.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-[#94A3B8] bg-slate-950/20">
              No regional featured plans registered.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPlans.map((plan: any) => {
                const priceFormatted = (plan.price / 100).toLocaleString("en-US", {
                  style: "currency",
                  currency: plan.currency,
                });
                const locationName = plan.country?.name || plan.region?.name || "Global Coverage";

                return (
                  <Card key={plan.id} className="relative overflow-hidden border-white/5 bg-slate-950/60 hover:border-[#0052CC]/40 hover:bg-slate-950 transition-all duration-300 flex flex-col justify-between shadow-2xl group rounded-2xl">
                    <div className="absolute top-0 right-0 h-[80px] w-[80px] bg-gradient-to-br from-[#0052CC]/15 to-transparent blur-md pointer-events-none" />
                    
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-center">
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#00C2FF] font-bold uppercase tracking-wider">
                          <Globe className="h-3 w-3" />
                          {locationName}
                        </span>
                        <span className="rounded-full bg-[#00C2FF]/10 px-2.5 py-0.5 text-[9px] font-bold text-[#00C2FF] uppercase tracking-widest border border-[#00C2FF]/15">
                          Featured
                        </span>
                      </div>
                      <CardTitle className="text-xl text-white font-extrabold mt-2 tracking-tight group-hover:text-[#00C2FF] transition-colors">
                        {plan.name}
                      </CardTitle>
                      <CardDescription className="text-slate-400 text-xs leading-relaxed mt-1">
                        {plan.description || `Premium high speed internet access across ${locationName}`}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="py-2 border-t border-b border-white/5 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Price</p>
                        <div className="flex items-baseline">
                          <span className="text-2xl font-black text-white">{priceFormatted}</span>
                          <span className="text-xs text-[#94A3B8] ml-1">/ {plan.validityDays}d</span>
                        </div>
                      </div>

                      <div className="text-right space-y-1">
                        <span className="inline-flex items-center gap-1 rounded bg-slate-900 border border-white/5 px-2.5 py-0.5 text-xs text-slate-350 font-medium">
                          <Wifi className="h-3.5 w-3.5 text-[#00C2FF]" />
                          {plan.networkType}
                        </span>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-4 pb-5">
                      <Link
                        href={`/plans/${plan.slug}`}
                        className="w-full inline-flex items-center justify-center bg-[#0052CC] hover:bg-[#0052CC]/90 text-white text-xs font-bold py-2 rounded-xl transition-all shadow-md gap-1.5"
                      >
                        Select Package
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Testimonials */}
      <section className="z-10 w-full max-w-7xl py-16 px-6 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-white">Loved by Global Travelers</h2>
          <p className="text-sm text-[#94A3B8]">Join thousands of explorers staying online with BirdSIM.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              name: "Sarah Jenkins",
              tag: "Digital Nomad",
              quote: "Saved me hundreds of dollars in cellular roaming during my travels across Southeast Asia. Setting up the QR profile was insanely fast.",
              rating: 5,
            },
            {
              name: "Alex Mercer",
              tag: "Business Traveler",
              quote: "The dual-SIM support allows me to keep my primary contact number open for banking verification while routing all my data via BirdSIM.",
              rating: 5,
            },
            {
              name: "Yuki Tanaka",
              tag: "Student Abroad",
              quote: "Used this during my semester exchange in Europe. I crossed 6 borders and cellular signals never dropped once. Super fast speeds.",
              rating: 5,
            },
            {
              name: "Carlos Silva",
              tag: "Frequent Flyer",
              quote: "Unbelievably simple. No passport scans or registry forms needed at airport booths. Activated the data plan in my taxi.",
              rating: 5,
            },
          ].map((test, i) => (
            <Card key={i} className="border-white/5 bg-slate-950/40 p-6 rounded-2xl flex flex-col justify-between shadow-xl">
              <div className="space-y-4">
                <div className="flex gap-1">
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-300 italic leading-relaxed">&ldquo;{test.quote}&rdquo;</p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/5">
                <p className="text-xs font-bold text-white">{test.name}</p>
                <p className="text-[10px] text-[#00C2FF] font-semibold mt-0.5">{test.tag}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ Section (Accordion) */}
      <section id="faq" className="z-10 w-full max-w-3xl py-16 px-6 space-y-8 scroll-mt-24">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black text-white">Frequently Asked Questions</h2>
          <p className="text-sm text-[#94A3B8]">Everything you need to know about setting up your eSIM data card.</p>
        </div>

        <div className="space-y-4">
          {faqData.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className="border border-white/5 bg-slate-950/40 rounded-2xl overflow-hidden transition-all duration-350"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full flex justify-between items-center p-5 text-left text-sm font-extrabold text-white hover:bg-white/5 transition-colors"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`h-4.5 w-4.5 text-[#94A3B8] transition-transform duration-350 ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="p-5 pt-0 text-xs text-[#94A3B8] leading-relaxed border-t border-white/5">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 w-full max-w-5xl px-6 py-20">
        <div className="rounded-3xl border border-white/5 bg-gradient-to-br from-[#0A2540] to-[#030712] p-8 md:p-16 text-center relative overflow-hidden shadow-2xl space-y-6">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,194,255,0.1),transparent_50%)]" />
          
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight relative z-10">
            Your Next Trip Starts Connected
          </h2>
          <p className="text-sm text-[#94A3B8] max-w-md mx-auto relative z-10">
            Get your BirdSIM package today and enjoy high-speed, boundary-free travel data right when you land.
          </p>

          <div className="flex flex-wrap justify-center gap-4 relative z-10 pt-4">
            <a
              href="#destinations"
              className="inline-flex items-center justify-center bg-[#00C2FF] hover:bg-[#00C2FF]/90 text-[#030712] font-extrabold py-3 px-8 rounded-xl shadow-lg transition-colors"
            >
              Buy eSIM
            </a>
            <a
              href="#destinations"
              className="inline-flex items-center justify-center border border-white/10 hover:bg-white/5 text-white font-semibold py-3 px-8 rounded-xl transition-colors"
            >
              View Plans
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="z-10 w-full border-t border-white/5 mt-12 bg-slate-950/20 py-16">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-2 md:grid-cols-6 gap-8 text-xs">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#0052CC]">
                <Compass className="h-4 w-4 text-white" />
              </span>
              <span className="font-extrabold text-white text-base">BirdSIM</span>
            </div>
            <p className="text-[#94A3B8] leading-relaxed max-w-xs">
              Premium digital eSIM provider delivering high-speed cellular packages to travelers globally.
            </p>
            <p className="text-slate-600">
              © {new Date().getFullYear()} BirdSIM. All rights reserved.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-4">Destinations</h4>
            <ul className="space-y-2.5 text-[#94A3B8]">
              <li><a href="#destinations" className="hover:text-white transition-colors">Asia</a></li>
              <li><a href="#destinations" className="hover:text-white transition-colors">Europe</a></li>
              <li><a href="#destinations" className="hover:text-white transition-colors">North America</a></li>
              <li><a href="#destinations" className="hover:text-white transition-colors">Middle East</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-4">Coverage</h4>
            <ul className="space-y-2.5 text-[#94A3B8]">
              <li><a href="#coverage" className="hover:text-white transition-colors">Partner Carriers</a></li>
              <li><a href="#coverage" className="hover:text-white transition-colors">5G Availability</a></li>
              <li><a href="#coverage" className="hover:text-white transition-colors">Network Map</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing Matrix</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-4">SaaS Platform</h4>
            <ul className="space-y-2.5 text-[#94A3B8]">
              <li><a href="http://localhost:3001/swagger" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Developer API</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Integrations</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">API Docs</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">Systems Health</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-4">Legal</h4>
            <ul className="space-y-2.5 text-[#94A3B8]">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Refund Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">GSMA Compliance</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </main>
  );
}

// Icons placeholders for How It Works
function CreditCardIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  );
}

function QrCodeIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="5" height="5" x="3" y="3" rx="1" />
      <rect width="5" height="5" x="16" y="3" rx="1" />
      <rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16v5h-5" />
      <path d="M21 21v.01" />
      <path d="M12 7v3" />
      <path d="M12 12v3" />
      <path d="M16 12h-2" />
      <path d="M21 12v.01" />
      <path d="M12 21v-3" />
    </svg>
  );
}

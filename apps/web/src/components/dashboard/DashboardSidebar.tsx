"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard, ArrowLeft, User, Compass, Menu, X } from "lucide-react";
import { Button } from "@birdsim/ui";
import { LogoutButton } from "../LogoutButton";
import { motion, AnimatePresence } from "framer-motion";

interface DashboardSidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    {
      name: "My eSIMs",
      href: "/dashboard",
      icon: LayoutDashboard,
      colorClass: "text-violet-400",
    },
    {
      name: "Purchase History",
      href: "/dashboard/orders",
      icon: CreditCard,
      colorClass: "text-sky-400",
    },
  ];

  return (
    <>
      {/* Mobile Top Navbar */}
      <header className="sticky top-0 z-40 flex md:hidden items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-white/5 w-full backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2">
          <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500">
            <Compass className="h-4 w-4 text-white" />
          </span>
          <span className="bg-gradient-to-r from-white to-slate-200 bg-clip-text text-lg font-bold tracking-tight text-transparent">
            BirdSIM Space
          </span>
        </Link>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden w-full bg-slate-950/95 border-b border-white/5 px-6 py-5 flex flex-col gap-4 z-30 sticky top-[61px] overflow-hidden"
          >
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-white/10 text-white shadow-md"
                        : "text-slate-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${item.colorClass}`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-white/5 pt-4 space-y-3">
              <div className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/5 text-xs flex items-center gap-2">
                <User className="h-4 w-4 text-violet-400 shrink-0" />
                <div className="truncate">
                  <span className="font-semibold text-slate-200 block truncate">{user.name}</span>
                  <span className="text-[10px] text-slate-500 block truncate">{user.email}</span>
                </div>
              </div>
              
              <Link href="/" onClick={() => setIsOpen(false)}>
                <Button variant="ghost" className="w-full justify-start text-xs text-slate-400 hover:text-white hover:bg-white/5 gap-2 rounded-xl">
                  <ArrowLeft className="h-3 w-3" />
                  Back to Catalog
                </Button>
              </Link>
              <LogoutButton />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex w-64 border-r border-white/5 bg-slate-950/40 backdrop-blur-md flex-col shrink-0 min-h-screen">
        {/* Brand logo */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500">
              <Compass className="h-4 w-4 text-white" />
            </span>
            <span className="bg-gradient-to-r from-white to-slate-200 bg-clip-text text-lg font-bold tracking-tight text-transparent">
              BirdSIM Space
            </span>
          </Link>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-white/10 text-white shadow-md"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className={`h-4 w-4 ${item.colorClass}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <div className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/5 text-xs flex items-center gap-2">
            <User className="h-4 w-4 text-violet-400 shrink-0" />
            <div className="truncate">
              <span className="font-semibold text-slate-200 block truncate">{user.name}</span>
              <span className="text-[10px] text-slate-500 block truncate">{user.email}</span>
            </div>
          </div>
          <Link href="/">
            <Button variant="ghost" className="w-full justify-start text-xs text-slate-400 hover:text-white hover:bg-white/5 gap-2 rounded-xl">
              <ArrowLeft className="h-3 w-3" />
              Back to Catalog
            </Button>
          </Link>
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}

export default DashboardSidebar;

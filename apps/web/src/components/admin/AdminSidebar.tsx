"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Radio, CreditCard, ArrowLeft, Globe, Map, Menu, X } from "lucide-react";
import { Button } from "@birdsim/ui";
import { LogoutButton } from "../LogoutButton";
import { motion, AnimatePresence } from "framer-motion";

interface AdminSidebarProps {
  user: {
    email?: string | null;
  };
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      colorClass: "text-violet-400",
    },
    {
      name: "Countries",
      href: "/admin/countries",
      icon: Globe,
      colorClass: "text-sky-400",
    },
    {
      name: "Regions",
      href: "/admin/regions",
      icon: Map,
      colorClass: "text-violet-400",
    },
    {
      name: "Customers",
      href: "/admin/customers",
      icon: Users,
      colorClass: "text-violet-400",
    },
    {
      name: "Plan Catalog",
      href: "/admin/plans",
      icon: Radio,
      colorClass: "text-sky-400",
    },
    {
      name: "Orders & Sales",
      href: "/admin/orders",
      icon: CreditCard,
      colorClass: "text-violet-400",
    },
  ];

  return (
    <>
      {/* Mobile Top Navbar */}
      <header className="sticky top-0 z-40 flex md:hidden items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800/80 w-full backdrop-blur-md">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-lg font-bold text-transparent">
            BirdSIM Admin
          </span>
        </Link>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl text-[#94A3B8] hover:text-white hover:bg-slate-900 transition-colors focus:outline-none"
          aria-label="Toggle admin navigation menu"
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
            className="md:hidden w-full bg-slate-950/95 border-b border-slate-800/80 px-6 py-5 flex flex-col gap-4 z-30 sticky top-[61px] overflow-hidden"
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
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-slate-900 text-white shadow-md border border-slate-800"
                        : "text-slate-300 hover:text-white hover:bg-slate-900"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${item.colorClass}`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-slate-800/80 pt-4 space-y-3">
              <div className="px-3 py-2 rounded-lg bg-slate-900/40 border border-slate-850 text-xs">
                <span className="text-slate-500 block">Logged in as</span>
                <span className="font-semibold text-slate-355 truncate block">{user.email}</span>
              </div>
              
              <Link href="/" onClick={() => setIsOpen(false)}>
                <Button variant="ghost" className="w-full justify-start text-xs text-slate-400 hover:text-white hover:bg-slate-900 gap-2 rounded-lg">
                  <ArrowLeft className="h-3 w-3" />
                  Back to Storefront
                </Button>
              </Link>
              <LogoutButton className="hover:bg-slate-900" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex w-64 border-r border-slate-800/80 bg-slate-950/60 backdrop-blur-md flex-col shrink-0 min-h-screen">
        {/* Brand logo */}
        <div className="p-6 border-b border-slate-800/85 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-xl font-bold text-transparent">
              BirdSIM Admin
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-md border border-slate-800"
                    : "text-slate-300 hover:text-white hover:bg-slate-900"
                }`}
              >
                <Icon className={`h-4 w-4 ${item.colorClass}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <div className="px-3 py-2 rounded-lg bg-slate-900/40 border border-slate-850 text-xs">
            <span className="text-slate-500 block">Logged in as</span>
            <span className="font-semibold text-slate-355 truncate block">{user.email}</span>
          </div>
          <Link href="/">
            <Button variant="ghost" className="w-full justify-start text-xs text-slate-400 hover:text-white hover:bg-slate-900 gap-2">
              <ArrowLeft className="h-3 w-3" />
              Back to Storefront
            </Button>
          </Link>
          <LogoutButton className="hover:bg-slate-900" />
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;

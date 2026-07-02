import React from "react";
import { requireRole } from "~/lib/auth-guard";
import { DashboardSidebar } from "~/components/dashboard/DashboardSidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const user = await requireRole(["USER", "ADMIN"]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#03000a] text-slate-100 dark">
      {/* Responsive Navigation Sidebar */}
      <DashboardSidebar user={user} />

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

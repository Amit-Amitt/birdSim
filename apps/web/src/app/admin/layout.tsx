import React from "react";
import { requireAdmin } from "~/lib/auth-guard";
import { AdminSidebar } from "~/components/admin/AdminSidebar";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const adminUser = await requireAdmin();

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#020205] text-slate-100 dark">
      {/* Responsive Navigation Sidebar */}
      <AdminSidebar user={adminUser} />

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

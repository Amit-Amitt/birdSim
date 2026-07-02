import React from "react";
import { prisma } from "@birdsim/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { SuspendButton } from "./SuspendButton";

export default async function AdminCustomersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-6 md:p-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
          Customer Management
        </h1>
        <p className="text-sm text-slate-400">
          View all registered customers, monitor roles, and manage login statuses.
        </p>
      </div>

      <Card className="border-slate-800 bg-slate-900/60 shadow-2xl">
        <CardHeader>
          <CardTitle className="text-lg text-white font-bold">Registered Users ({users.length})</CardTitle>
          <CardDescription className="text-slate-400 text-xs">
            A real-time list of all profiles currently registered on the BirdSIM platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs uppercase bg-slate-950/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th scope="col" className="px-6 py-3">Name</th>
                  <th scope="col" className="px-6 py-3">Email Address</th>
                  <th scope="col" className="px-6 py-3">System Role</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Registered At</th>
                  <th scope="col" className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSuspended = user.name?.startsWith("[SUSPENDED]") || false;
                  const displayName = isSuspended ? user.name?.replace("[SUSPENDED] ", "") : user.name || "N/A";

                  return (
                    <tr key={user.id} className="border-b border-slate-850 hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-white truncate max-w-[150px]">
                        {displayName}
                      </td>
                      <td className="px-6 py-4 truncate max-w-[200px]">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          user.role === "ADMIN" 
                            ? "bg-violet-500/15 border border-violet-500/30 text-violet-400"
                            : "bg-slate-800 border border-slate-700 text-slate-350"
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isSuspended
                            ? "bg-red-500/10 border border-red-500/20 text-red-400"
                            : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${isSuspended ? "bg-red-400" : "bg-emerald-400"}`} />
                          {isSuspended ? "Suspended" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {user.role !== "ADMIN" && (
                          <SuspendButton userId={user.id} isSuspended={isSuspended} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

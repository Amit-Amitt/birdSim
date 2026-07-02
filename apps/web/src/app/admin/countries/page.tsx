import React from "react";
import { prisma } from "@birdsim/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { CreateCountryForm } from "./CreateCountryForm";
import { ToggleCountryButton } from "./ToggleCountryButton";
import { DeleteCountryButton } from "./DeleteCountryButton";

export default async function AdminCountriesPage() {
  const countries = await prisma.country.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="p-6 md:p-12 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Country Catalog Management
          </h1>
          <p className="text-sm text-slate-400">
            View, add, modify, and delete countries registered in the BirdSIM system.
          </p>
        </div>
        <CreateCountryForm />
      </div>

      <Card className="border-slate-800 bg-slate-900/60 shadow-2xl">
        <CardHeader>
          <CardTitle className="text-lg text-white font-bold">Registered Countries ({countries.length})</CardTitle>
          <CardDescription className="text-slate-400 text-xs">
            A real-time list of all countries that support cellular plans.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs uppercase bg-slate-950/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th scope="col" className="px-6 py-3">Flag</th>
                  <th scope="col" className="px-6 py-3">Country Name</th>
                  <th scope="col" className="px-6 py-3">ISO Code</th>
                  <th scope="col" className="px-6 py-3">Slug</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Created At</th>
                  <th scope="col" className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {countries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                      No countries have been added yet.
                    </td>
                  </tr>
                ) : (
                  countries.map((c) => (
                    <tr key={c.id} className="border-b border-slate-850 hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4 text-xl">
                        {c.flag || "🌐"}
                      </td>
                      <td className="px-6 py-4 font-semibold text-white truncate max-w-[200px]">
                        {c.name}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-sky-400">
                        {c.isoCode}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs font-mono">
                        {c.slug}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          c.isActive
                            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                            : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${c.isActive ? "bg-emerald-400" : "bg-amber-400"}`} />
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(c.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        <ToggleCountryButton countryId={c.id} isActive={c.isActive} />
                        <DeleteCountryButton countryId={c.id} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import React from "react";
import { prisma } from "@birdsim/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@birdsim/ui";
import { RefundButton } from "./RefundButton";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      user: {
        select: { name: true, email: true },
      },
      plan: {
        select: { name: true, price: true, currency: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-6 md:p-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
          Order & Transaction Logs
        </h1>
        <p className="text-sm text-slate-400">
          Track customer payments, monitor eSIM order fulfillments, and process refunds.
        </p>
      </div>

      <Card className="border-slate-800 bg-slate-900/60 shadow-2xl">
        <CardHeader>
          <CardTitle className="text-lg text-white font-bold">Customer Orders ({orders.length})</CardTitle>
          <CardDescription className="text-slate-400 text-xs">
            Comprehensive log of all purchase operations and checkout statuses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs uppercase bg-slate-950/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th scope="col" className="px-6 py-3">Order #</th>
                  <th scope="col" className="px-6 py-3">Customer</th>
                  <th scope="col" className="px-6 py-3">eSIM Plan</th>
                  <th scope="col" className="px-6 py-3">Total Amount</th>
                  <th scope="col" className="px-6 py-3">Order Status</th>
                  <th scope="col" className="px-6 py-3">Payment</th>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-slate-500">
                      No orders have been placed yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const formattedTotal = (order.totalAmount / 100).toLocaleString("en-US", {
                      style: "currency",
                      currency: order.currency,
                    });

                    return (
                      <tr key={order.id} className="border-b border-slate-850 hover:bg-slate-900/30 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs font-semibold text-violet-400">
                          {order.orderNumber}
                        </td>
                        <td className="px-6 py-4 truncate max-w-[150px]">
                          <span className="block font-medium text-white">
                            {order.user.name || "N/A"}
                          </span>
                          <span className="block text-xs text-slate-500 truncate">
                            {order.user.email}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-medium text-white truncate max-w-[150px]">
                          {order.plan.name}
                        </td>
                        <td className="px-6 py-4 font-bold text-white">
                          {formattedTotal}
                        </td>
                        <td className="px-6 py-4 text-xs">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${
                            order.status === "COMPLETED"
                              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                              : order.status === "CANCELLED"
                              ? "bg-red-500/10 border border-red-500/20 text-red-400"
                              : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs">
                          <span className={`px-2 py-0.5 rounded font-semibold ${
                            order.paymentStatus === "PAID"
                              ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
                              : order.paymentStatus === "REFUNDED"
                              ? "bg-amber-550/15 border border-amber-500/30 text-amber-400"
                              : "bg-red-500/15 border border-red-500/30 text-red-400"
                          }`}>
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {order.paymentStatus === "PAID" && (
                            <RefundButton orderId={order.id} paymentStatus={order.paymentStatus} />
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

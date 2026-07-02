"use client";

import React, { useState } from "react";
import { Button } from "@birdsim/ui";
import { refundOrder } from "../../actions/admin";

interface RefundButtonProps {
  orderId: string;
  paymentStatus: string;
}

export function RefundButton({ orderId, paymentStatus }: RefundButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleRefund = async () => {
    const reason = prompt("Enter reason for this Stripe refund:");
    if (reason === null) return; // Cancelled

    setLoading(true);
    try {
      const res = await refundOrder(orderId, reason || "Requested by customer");
      if (res?.error) {
        alert(res.error);
      } else {
        alert("Refund processed successfully!");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const isRefunded = paymentStatus === "REFUNDED";

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={loading || isRefunded}
      onClick={handleRefund}
      className={`h-8 text-xs font-semibold px-3 ${
        isRefunded
          ? "border-slate-800 bg-slate-950 text-slate-600 cursor-not-allowed"
          : "border-amber-500/30 hover:border-amber-500 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400"
      }`}
    >
      {loading ? "Refunding..." : isRefunded ? "Refunded" : "Refund"}
    </Button>
  );
}

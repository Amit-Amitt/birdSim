"use client";

import React, { useState } from "react";
import { Button } from "@birdsim/ui";
import { cancelPendingOrder } from "../../actions/orders";
import { Loader2 } from "lucide-react";

interface CancelOrderButtonProps {
  orderId: string;
}

export function CancelOrderButton({ orderId }: CancelOrderButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel this pending order?")) return;
    setLoading(true);
    try {
      const res = await cancelPendingOrder(orderId);
      if (res.error) {
        alert(res.error);
      }
    } catch (err) {
      alert("Failed to cancel order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={loading}
      onClick={handleCancel}
      className="border-red-500/30 hover:border-red-500/60 hover:bg-red-950/20 text-red-400 text-xs font-semibold rounded-lg"
    >
      {loading && <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />}
      Cancel Order
    </Button>
  );
}
